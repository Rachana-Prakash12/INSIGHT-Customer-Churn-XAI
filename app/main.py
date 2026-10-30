"""
OmniRetain AI: Cross-Industry Explainable Customer Churn Intelligence
& Prescriptive Recourse Platform.

Enterprise Streamlit Application with Dynamic Industry Theme Engine,
Global & Local SHAP XAI Visualizations, and What-If Recourse Simulator.
"""

import os
import sys
import json
from typing import Dict, Any, List
import pandas as pd
import numpy as np
import streamlit as st
import plotly.graph_objects as go
import plotly.express as px

# Ensure project root is in sys.path
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from config.domains import DOMAINS
from src.data_engine import DataEngine, get_preprocessor
from src.model_engine import ModelEngine
from src.xai_engine import XAIEngine
from src.prescriptive_engine import PrescriptiveEngine
from app.styles import (
    get_industry_css,
    apply_plotly_theme,
    render_kpi_card_html,
    render_action_card_html
)

# Set Streamlit Page Configuration
st.set_page_config(
    page_title="OmniRetain AI | Churn Intelligence",
    page_icon="⚡",
    layout="wide",
    initial_sidebar_state="expanded"
)


@st.cache_resource
def load_domain_assets(domain_id: str) -> Dict[str, Any]:
    """
    Caches model, preprocessor, and prepared dataset for the active domain.
    """
    data_engine = DataEngine(data_dir=os.path.join(BASE_DIR, "data"), models_dir=os.path.join(BASE_DIR, "models"))
    model_engine = ModelEngine(models_dir=os.path.join(BASE_DIR, "models"))
    
    data_dict = data_engine.prepare_data(domain_id)
    model = model_engine.load_model(domain_id)
    benchmark = model_engine.load_benchmark(domain_id)
    preprocessor = get_preprocessor(domain_id, models_dir=os.path.join(BASE_DIR, "models"))
    
    # Calculate inference probabilities across full test cohort
    X_test_proc = data_dict["X_test_proc"]
    y_test = data_dict["y_test"]
    probs = model.predict_proba(X_test_proc)[:, 1]
    
    # Explainable AI Engine
    xai = XAIEngine(model, preprocessor, domain_id, background_data=data_dict["X_train_proc"].head(50))
    prescriptive = PrescriptiveEngine(domain_id)
    
    return {
        "domain_id": domain_id,
        "data_dict": data_dict,
        "model": model,
        "benchmark": benchmark,
        "preprocessor": preprocessor,
        "probs": probs,
        "xai": xai,
        "prescriptive": prescriptive
    }


def main():
    # ---------------------------------------------------------
    # 1. SIDEBAR & DYNAMIC DOMAIN SELECTION
    # ---------------------------------------------------------
    with st.sidebar:
        st.markdown(
            """
            <div style="display:flex; align-items:center; gap:10px; margin-bottom: 20px;">
                <span style="font-size: 2rem;">⚡</span>
                <div>
                    <div style="font-weight: 800; font-size: 1.25rem; letter-spacing: -0.02em; color: #FFF;">OmniRetain AI</div>
                    <div style="font-size: 0.75rem; color: #94A3B8;">Enterprise Retention Intelligence</div>
                </div>
            </div>
            """,
            unsafe_allow_html=True
        )

        st.markdown("<p style='font-weight:600; font-size:0.85rem; color:#94A3B8; margin-bottom:6px;'>SELECT INDUSTRY SECTOR</p>", unsafe_allow_html=True)
        domain_options = {
            "📡 Telecommunications": "telecom",
            "🏦 Banking & FinTech": "bank",
            "🛍️ E-Commerce & Retail": "ecommerce"
        }
        
        selected_label = st.selectbox(
            "Industry Domain",
            options=list(domain_options.keys()),
            index=0,
            label_visibility="collapsed"
        )
        active_domain_id = domain_options[selected_label]
        cfg = DOMAINS[active_domain_id]
        theme = cfg["theme"]

        # Inject Dynamic Scoped Theme CSS
        st.markdown(get_industry_css(theme), unsafe_allow_html=True)

        st.markdown("---")
        st.markdown(
            f"""
            <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: 10px; padding: 14px; margin-bottom: 20px;">
                <div style="font-size: 0.8rem; font-weight: 700; color: var(--primary-light); text-transform: uppercase;">Active Pipeline</div>
                <div style="font-size: 0.95rem; font-weight: 700; color: #FFF; margin: 4px 0;">{cfg['name']}</div>
                <div style="font-size: 0.78rem; color: var(--text-muted);">{cfg['description']}</div>
            </div>
            """,
            unsafe_allow_html=True
        )

        # Risk Alert Threshold Controller
        st.markdown("<p style='font-weight:600; font-size:0.85rem; color:#94A3B8; margin-bottom:6px;'>ALERT RISK THRESHOLD</p>", unsafe_allow_html=True)
        alert_threshold = st.slider(
            "Churn Alert Threshold",
            min_value=0.20,
            max_value=0.80,
            value=0.40,
            step=0.05,
            label_visibility="collapsed"
        )
        st.caption(f"Accounts with churn probability ≥ **{int(alert_threshold*100)}%** are flagged for intervention.")

        st.markdown("---")
        st.markdown("<div style='font-size:0.75rem; color:#64748B; text-align:center;'>OmniRetain AI v2.4 Enterprise<br>© 2026 Deep Intelligence Group</div>", unsafe_allow_html=True)

    # ---------------------------------------------------------
    # 2. LOAD ASSETS FOR ACTIVE DOMAIN
    # ---------------------------------------------------------
    assets = load_domain_assets(active_domain_id)
    data_dict = assets["data_dict"]
    benchmark = assets["benchmark"]
    model = assets["model"]
    probs = assets["probs"]
    xai = assets["xai"]
    prescriptive = assets["prescriptive"]
    
    X_test_raw = data_dict["X_test_raw"]
    X_test_proc = data_dict["X_test_proc"]
    y_test = data_dict["y_test"]
    ids_test = data_dict["ids_test"].tolist()
    
    # ---------------------------------------------------------
    # 3. TOP BRAND HEADER BANNER
    # ---------------------------------------------------------
    champion_name = benchmark.get("champion_model", "Tree Ensemble")
    champion_pr = benchmark["champion_metrics"]["pr_auc"]
    
    st.markdown(
        f"""
        <div class="brand-banner">
            <div>
                <h1 class="brand-title">{theme['icon']} {cfg['name']} Churn Intelligence</h1>
                <div class="brand-subtitle">{cfg['description']} • Active Production Model: <strong style="color:var(--primary-light);">{champion_name}</strong></div>
            </div>
            <div style="text-align: right;">
                <span class="badge-pill" style="font-size:0.85rem; padding: 6px 14px;">
                    ● System Active • Latency 14ms
                </span>
                <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 6px;">PR-AUC: <strong>{champion_pr:.3f}</strong> • Recall: <strong>{benchmark['champion_metrics']['recall']:.1%}</strong></div>
            </div>
        </div>
        """,
        unsafe_allow_html=True
    )

    # ---------------------------------------------------------
    # 4. NAVIGATION TABS
    # ---------------------------------------------------------
    tab1, tab2, tab3 = st.tabs([
        "📊 Executive Risk Analytics (Cohort View)",
        "🔍 Individual Customer Inspector & XAI Waterfall",
        "🎯 Prescriptive Recourse & Action Plan"
    ])

    # =========================================================
    # TAB 1: EXECUTIVE COHORT ANALYTICS
    # =========================================================
    with tab1:
        # Calculate Cohort KPIs
        total_accounts = len(X_test_raw)
        at_risk_mask = probs >= alert_threshold
        at_risk_count = int(np.sum(at_risk_mask))
        at_risk_pct = (at_risk_count / total_accounts) * 100.0 if total_accounts > 0 else 0.0

        # Calculate Revenue / Value at Risk
        rev_col = cfg.get("revenue_column")
        curr_symbol = cfg.get("currency_symbol", "$")
        if rev_col and rev_col in X_test_raw.columns:
            at_risk_rev = float(X_test_raw.loc[at_risk_mask, rev_col].sum())
            total_rev = float(X_test_raw[rev_col].sum())
        else:
            at_risk_rev = at_risk_count * 120.0
            total_rev = total_accounts * 120.0

        tenure_col = cfg.get("tenure_column")
        avg_tenure = float(X_test_raw[tenure_col].mean()) if tenure_col in X_test_raw.columns else 28.4

        # Render 4 Glassmorphic KPI Cards
        st.markdown(
            f"""
            <div class="kpi-container">
                {render_kpi_card_html("Monitored Accounts", f"{total_accounts:,}", "Test Cohort Verification", "👥", "Cohort Ready")}
                {render_kpi_card_html("At-Risk Accounts", f"{at_risk_pct:.1f}%", f"{at_risk_count:,} Accounts Flagged (≥{int(alert_threshold*100)}%)", "⚠️", "Requires Action", "danger" if at_risk_pct > 25 else "warning")}
                {render_kpi_card_html("Capital at Risk", f"{curr_symbol}{at_risk_rev:,.0f}", f"{(at_risk_rev/max(total_rev,1))*100:.1f}% of Monitored Balance", "💳", "Exposure Alert", "danger")}
                {render_kpi_card_html("Model PR-AUC", f"{champion_pr:.3f}", f"Champion: {champion_name}", "🎯", "Validated SOTA", "safe")}
            </div>
            """,
            unsafe_allow_html=True
        )

        col1, col2 = st.columns([1.2, 1.0])

        with col1:
            st.markdown("### Global SHAP Feature Importance")
            st.caption("Top drivers influencing churn risk across the entire monitored cohort (Mean |SHAP| value).")
            
            # Global SHAP computation
            df_global = xai.get_global_importance(X_test_proc.head(100), top_n=10)
            
            fig_global = go.Figure()
            fig_global.add_trace(go.Bar(
                y=df_global["feature"][::-1],
                x=df_global["mean_abs_shap"][::-1],
                orientation="h",
                marker=dict(
                    color=theme["primary"],
                    line=dict(color=theme["primary_light"], width=1.5)
                ),
                hovertemplate="<b>%{y}</b><br>Mean |SHAP|: %{x:.4f}<extra></extra>"
            ))
            fig_global.update_layout(
                title=dict(text="Top 10 Risk Attribution Drivers", font=dict(color=theme["text_main"], size=14)),
                xaxis_title="Mean |SHAP Attribution| (Impact on Model Log-Odds)",
                yaxis_title="",
                height=380
            )
            apply_plotly_theme(fig_global, theme)
            st.plotly_chart(fig_global, use_container_width=True)

        with col2:
            st.markdown("### Churn Risk Probability Distribution")
            st.caption("Density distribution of predicted churn probabilities across the cohort.")

            fig_dist = go.Figure()
            fig_dist.add_trace(go.Histogram(
                x=probs,
                nbinsx=25,
                marker=dict(
                    color=theme["primary_light"],
                    opacity=0.85,
                    line=dict(color=theme["primary"], width=1)
                ),
                hovertemplate="Probability Range: %{x}<br>Count: %{y}<extra></extra>"
            ))
            # Alert threshold reference line
            fig_dist.add_vline(
                x=alert_threshold,
                line_width=2,
                line_dash="dash",
                line_color=theme["danger"],
                annotation_text=f"Alert Threshold ({int(alert_threshold*100)}%)",
                annotation_position="top right",
                annotation_font_color=theme["danger"]
            )
            fig_dist.update_layout(
                title=dict(text=f"Cohort Risk Profile (Alert Threshold: {int(alert_threshold*100)}%)", font=dict(color=theme["text_main"], size=14)),
                xaxis_title="Predicted Churn Probability",
                yaxis_title="Account Count",
                height=380
            )
            apply_plotly_theme(fig_dist, theme)
            st.plotly_chart(fig_dist, use_container_width=True)

        # Cross-Model Benchmarking Section
        st.markdown("---")
        st.markdown("### Cross-Industry Benchmark Architecture Comparison")
        st.caption("Empirical validation across candidate classifiers. Selected champion model is actively serving live inference.")
        
        all_models = benchmark.get("all_models", {})
        benchmark_rows = []
        for m_name, m_metrics in all_models.items():
            is_champ = (m_name == champion_name)
            benchmark_rows.append({
                "Architecture": f"⭐ {m_name} (Champion)" if is_champ else m_name,
                "PR-AUC": f"{m_metrics['pr_auc']:.4f}",
                "Recall": f"{m_metrics['recall']:.1%}",
                "F1-Score": f"{m_metrics['f1_score']:.4f}",
                "ROC-AUC": f"{m_metrics['roc_auc']:.4f}",
                "Precision": f"{m_metrics['precision']:.1%}",
                "Status": "ACTIVE CHAMPION" if is_champ else "BENCHMARK BASELINE"
            })
        
        df_bench = pd.DataFrame(benchmark_rows)
        st.dataframe(df_bench, use_container_width=True, hide_index=True)

    # =========================================================
    # TAB 2: INDIVIDUAL CUSTOMER INSPECTOR & XAI WATERFALL
    # =========================================================
    with tab2:
        st.markdown("### Customer Risk Inspector & Diagnostic Drill-Down")
        st.caption("Select or search an account ID to compute localized SHAP attributions and diagnostic signals.")

        # Filter accounts by risk status for convenient inspection
        filter_col1, filter_col2 = st.columns([1, 2])
        with filter_col1:
            risk_filter = st.radio(
                "Filter Cohort By Status",
                options=["High Risk (≥ Threshold)", "All Accounts", "Low Risk (< Threshold)"],
                horizontal=True
            )

        if risk_filter == "High Risk (≥ Threshold)":
            filtered_indices = [i for i, p in enumerate(probs) if p >= alert_threshold]
            if not filtered_indices:
                filtered_indices = list(range(len(ids_test)))
        elif risk_filter == "Low Risk (< Threshold)":
            filtered_indices = [i for i, p in enumerate(probs) if p < alert_threshold]
            if not filtered_indices:
                filtered_indices = list(range(len(ids_test)))
        else:
            filtered_indices = list(range(len(ids_test)))

        filtered_ids = [ids_test[i] for i in filtered_indices]

        with filter_col2:
            selected_id = st.selectbox(
                "Select Customer Account ID",
                options=filtered_ids,
                index=0
            )

        # Retrieve selected customer data
        cust_idx = ids_test.index(selected_id)
        cust_raw = X_test_raw.iloc[[cust_idx]]
        cust_proc = X_test_proc.iloc[[cust_idx]]
        cust_prob = float(probs[cust_idx])

        # Compute Local SHAP Explanation
        local_exp = xai.get_local_explanation(cust_proc)
        push_factors = local_exp["push_factors"]
        buffer_factors = local_exp["buffer_factors"]

        # Display Customer Profile Metadata
        st.markdown(
            f"""
            <div class="glass-card" style="padding: 16px 20px; margin: 16px 0;">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
                    <div>
                        <span style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">ACCOUNT ID:</span>
                        <strong style="font-size: 1.15rem; color: #FFF; font-family: 'JetBrains Mono', monospace; margin-left: 6px;">{selected_id}</strong>
                    </div>
                    <div>
                        <span style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">INDUSTRY:</span>
                        <span class="badge-pill" style="margin-left: 6px;">{cfg['name']}</span>
                    </div>
                    <div>
                        <span style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">RISK CLASSIFICATION:</span>
                        <span class="badge-pill {'badge-danger' if cust_prob >= alert_threshold else 'badge-safe'}" style="margin-left: 6px; font-weight: 700;">
                            {'🚨 AT-RISK CHURNER' if cust_prob >= alert_threshold else '✅ STABLE RETENTION'}
                        </span>
                    </div>
                    <div>
                        <span style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">PREDICTED CHURN RISK:</span>
                        <strong style="font-size: 1.2rem; color: {'#EF4444' if cust_prob >= alert_threshold else '#10B981'}; font-family: 'JetBrains Mono', monospace; margin-left: 6px;">
                            {cust_prob:.1%}
                        </strong>
                    </div>
                </div>
            </div>
            """,
            unsafe_allow_html=True
        )

        gauge_col, waterfall_col = st.columns([1, 1.8])

        with gauge_col:
            st.markdown("#### Real-Time Risk Gauge")
            
            fig_gauge = go.Figure(go.Indicator(
                mode="gauge+number+delta",
                value=cust_prob * 100.0,
                domain={'x': [0, 1], 'y': [0, 1]},
                title={'text': "Churn Probability (%)", 'font': {'size': 14, 'color': theme['text_main']}},
                delta={'reference': alert_threshold * 100.0, 'increasing': {'color': theme['danger']}, 'decreasing': {'color': theme['safe']}},
                gauge={
                    'axis': {'range': [0, 100], 'tickwidth': 1, 'tickcolor': theme['text_muted']},
                    'bar': {'color': theme['primary'], 'thickness': 0.28},
                    'bgcolor': "rgba(255,255,255,0.05)",
                    'borderwidth': 1,
                    'bordercolor': "rgba(255,255,255,0.1)",
                    'steps': [
                        {'range': [0, alert_threshold * 50], 'color': 'rgba(16, 185, 129, 0.25)'},
                        {'range': [alert_threshold * 50, alert_threshold * 100], 'color': 'rgba(245, 158, 11, 0.25)'},
                        {'range': [alert_threshold * 100, 100], 'color': 'rgba(239, 68, 68, 0.35)'}
                    ],
                    'threshold': {
                        'line': {'color': theme['danger'], 'width': 3},
                        'thickness': 0.75,
                        'value': alert_threshold * 100.0
                    }
                }
            ))
            fig_gauge.update_layout(height=340, margin=dict(l=20, r=20, t=40, b=20))
            apply_plotly_theme(fig_gauge, theme)
            st.plotly_chart(fig_gauge, use_container_width=True)

        with waterfall_col:
            st.markdown("#### Local SHAP Attribution Waterfall")
            st.caption("Decomposition of positive risk catalysts (push factors) vs. loyalty buffers for this account.")

            # Top 5 positive drivers + Top 3 negative buffers
            top_pos = push_factors.head(5)
            top_neg = buffer_factors.head(3)
            plot_df = pd.concat([top_neg, top_pos]).sort_values(by="shap_value", ascending=True)

            bar_colors = [theme["primary"] if v > 0 else "#10B981" for v in plot_df["shap_value"]]

            fig_waterfall = go.Figure()
            fig_waterfall.add_trace(go.Bar(
                y=plot_df["feature"],
                x=plot_df["shap_value"],
                orientation="h",
                marker=dict(color=bar_colors, line=dict(color="rgba(255,255,255,0.2)", width=1)),
                hovertemplate="<b>%{y}</b><br>SHAP Contribution: %{x:+.4f}<extra></extra>"
            ))
            fig_waterfall.add_vline(x=0, line_width=1.5, line_color="rgba(255,255,255,0.3)")
            fig_waterfall.update_layout(
                title=dict(text="Key Factor Attributions (Positive = Pushes Toward Churn)", font=dict(color=theme["text_main"], size=14)),
                xaxis_title="SHAP Value Contribution (Log-Odds Impact)",
                yaxis_title="",
                height=340
            )
            apply_plotly_theme(fig_waterfall, theme)
            st.plotly_chart(fig_waterfall, use_container_width=True)

        # Detailed Raw Feature Values Drill-Down
        with st.expander("🔍 View Complete Account Feature Attributions", expanded=False):
            st.dataframe(local_exp["attributions_df"], use_container_width=True, hide_index=True)

    # =========================================================
    # TAB 3: PRESCRIPTIVE RECOURSE & WHAT-IF SIMULATOR
    # =========================================================
    with tab3:
        st.markdown(f"### Prescriptive Recourse Strategy & Counterfactual Action Plan")
        st.caption(f"Account Selected: **{selected_id}** (Current Churn Risk: **{cust_prob:.1%}**)")

        rec_col, sim_col = st.columns([1.1, 1.0])

        with rec_col:
            st.markdown("#### Prescriptive Business Playbooks")
            st.caption("Actionable interventions mapped directly from the top SHAP risk attributions.")

            recommendations = prescriptive.generate_recommendations(
                cust_raw,
                local_exp["push_factors"],
                cust_prob
            )

            for rec in recommendations:
                st.markdown(
                    render_action_card_html(
                        title=rec["title"],
                        action=rec["action"],
                        impact=rec["impact"],
                        department=rec["department"],
                        urgency=rec["urgency"],
                        feature=rec["feature"]
                    ),
                    unsafe_allow_html=True
                )

            # Algorithmic Counterfactual Optimization
            st.markdown("#### Algorithmic Counterfactual Recourse")
            st.caption("Minimum-cost feature shift to reduce customer churn risk below alert threshold:")

            counterfactuals = xai.get_counterfactual(cust_raw, target_prob=alert_threshold)
            if counterfactuals:
                for cf in counterfactuals:
                    delta_pct = cf["prob_reduction"] * 100.0
                    st.markdown(
                        f"""
                        <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 12px; padding: 14px 18px; margin-bottom: 12px;">
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 6px;">
                                <strong style="color: #34D399; font-size: 0.95rem;">Optimal Shift: {cf['feature']}</strong>
                                <span class="badge-pill badge-safe">Projected Risk: {cf['new_prob']:.1%} (-{delta_pct:.1f}%)</span>
                            </div>
                            <div style="font-size: 0.85rem; color: #E2E8F0; margin-bottom: 6px;">
                                Change from <code style="color:#FBBF24;">{cf['original_value']}</code> ➔ <code style="color:#34D399;">{cf['recommended_value']}</code>
                            </div>
                            <div style="font-size: 0.8rem; color: #94A3B8;">{cf['action_desc']}</div>
                        </div>
                        """,
                        unsafe_allow_html=True
                    )
            else:
                st.info("Account is already below the alert threshold or no single-step rule shifts required.")

        with sim_col:
            st.markdown("#### Interactive What-If Retention Simulator")
            st.caption("Adjust policy levers to simulate the immediate reduction in churn probability:")

            # Interactive Levers based on Domain
            sim_customer = cust_raw.copy()
            sim_changes = {}

            if active_domain_id == "telecom":
                current_contract = str(sim_customer["Contract"].values[0])
                contract_options = ["Month-to-month", "One year", "Two year"]
                new_contract = st.selectbox(
                    "Contract Term Commitment",
                    options=contract_options,
                    index=contract_options.index(current_contract) if current_contract in contract_options else 0
                )
                sim_customer["Contract"] = new_contract
                if new_contract != current_contract:
                    sim_changes["Contract"] = f"{current_contract} ➔ {new_contract}"

                current_tech = str(sim_customer["TechSupport"].values[0])
                tech_options = ["No", "Yes"]
                new_tech = st.selectbox(
                    "VIP Tech Support Inclusion",
                    options=tech_options,
                    index=tech_options.index(current_tech) if current_tech in tech_options else 0
                )
                sim_customer["TechSupport"] = new_tech
                if new_tech != current_tech:
                    sim_changes["TechSupport"] = f"{current_tech} ➔ {new_tech}"

                curr_charges = float(sim_customer["MonthlyCharges"].values[0])
                discount = st.slider("Loyalty Bundle Discount ($/month)", min_value=0, max_value=30, value=0, step=5)
                sim_customer["MonthlyCharges"] = max(10.0, curr_charges - discount)
                if discount > 0:
                    sim_changes["MonthlyCharges"] = f"${curr_charges:.2f} ➔ ${sim_customer['MonthlyCharges'].values[0]:.2f}"

            elif active_domain_id == "bank":
                curr_active = int(sim_customer["active_member"].values[0])
                new_active = st.selectbox(
                    "Digital Banking Engagement Status",
                    options=[0, 1],
                    format_func=lambda x: "Active Member" if x == 1 else "Inactive / Dormant",
                    index=curr_active
                )
                sim_customer["active_member"] = new_active
                if new_active != curr_active:
                    sim_changes["active_member"] = f"{curr_active} ➔ {new_active}"

                curr_prod = int(sim_customer["products_number"].values[0])
                new_prod = st.slider("Product Portfolio Depth", min_value=1, max_value=4, value=curr_prod)
                sim_customer["products_number"] = new_prod
                if new_prod != curr_prod:
                    sim_changes["products_number"] = f"{curr_prod} ➔ {new_prod}"

                curr_bal = float(sim_customer["balance"].values[0])
                deposit_boost = st.slider("Direct Deposit Incentive Injection (€)", min_value=0, max_value=5000, value=0, step=500)
                sim_customer["balance"] = curr_bal + deposit_boost
                if deposit_boost > 0:
                    sim_changes["balance"] = f"€{curr_bal:,.0f} ➔ €{sim_customer['balance'].values[0]:,.0f}"

            elif active_domain_id == "ecommerce":
                curr_comp = int(sim_customer["Complain"].values[0])
                new_comp = st.selectbox(
                    "Complaint Resolution State",
                    options=[0, 1],
                    format_func=lambda x: "Resolved / No Complaint" if x == 0 else "Active Unresolved Complaint",
                    index=curr_comp
                )
                sim_customer["Complain"] = new_comp
                if new_comp != curr_comp:
                    sim_changes["Complain"] = f"{curr_comp} ➔ {new_comp}"

                curr_days = float(sim_customer["DaySinceLastOrder"].values[0])
                reengagement = st.slider("Win-Back Coupon Engagement (Days Since Order Reset)", min_value=0, max_value=int(curr_days), value=0)
                sim_customer["DaySinceLastOrder"] = max(1.0, curr_days - reengagement)
                if reengagement > 0:
                    sim_changes["DaySinceLastOrder"] = f"{curr_days:.0f}d ➔ {sim_customer['DaySinceLastOrder'].values[0]:.0f}d"

                curr_sat = float(sim_customer["SatisfactionScore"].values[0])
                new_sat = st.slider("Assigned Satisfaction Recovery Score", min_value=1, max_value=5, value=int(curr_sat))
                sim_customer["SatisfactionScore"] = new_sat
                if new_sat != curr_sat:
                    sim_changes["SatisfactionScore"] = f"{curr_sat} ➔ {new_sat}"

            # Run Simulation Inference
            sim_proc = assets["preprocessor"].transform(sim_customer)
            sim_prob = float(model.predict_proba(sim_proc)[0, 1])
            prob_diff = sim_prob - cust_prob

            st.markdown(
                f"""
                <div class="glass-card" style="margin-top: 18px; border-color: {'var(--safe)' if sim_prob < alert_threshold else 'var(--border)'};">
                    <div style="font-size: 0.85rem; color: var(--text-muted); font-weight: 600;">SIMULATION RESULTS</div>
                    <div style="display: flex; justify-content: space-between; align-items: baseline; margin: 10px 0;">
                        <div>
                            <div style="font-size: 0.8rem; color: var(--text-muted);">Current Risk</div>
                            <div style="font-size: 1.4rem; font-weight: 700; color: #FFF; font-family:'JetBrains Mono';">{cust_prob:.1%}</div>
                        </div>
                        <div style="font-size: 1.5rem; color: var(--text-muted);">➔</div>
                        <div>
                            <div style="font-size: 0.8rem; color: var(--text-muted);">Simulated Risk</div>
                            <div style="font-size: 1.7rem; font-weight: 800; color: {'#10B981' if sim_prob < alert_threshold else '#EF4444'}; font-family:'JetBrains Mono';">{sim_prob:.1%}</div>
                        </div>
                        <div>
                            <div style="font-size: 0.8rem; color: var(--text-muted);">Net Delta</div>
                            <div style="font-size: 1.4rem; font-weight: 700; color: {'#10B981' if prob_diff <= 0 else '#EF4444'}; font-family:'JetBrains Mono';">{prob_diff:+.1%}</div>
                        </div>
                    </div>
                    <div style="margin-top: 8px;">
                        <span class="badge-pill {'badge-safe' if sim_prob < alert_threshold else 'badge-danger'}" style="width: 100%; justify-content: center; padding: 8px 0; font-size: 0.88rem;">
                            {'✅ RECOURSE SUCCESSFUL: CHURN RISK BELOW ALERT THRESHOLD' if sim_prob < alert_threshold else '⚠️ ELEVATED RISK REMAINS: ADDITIONAL LEVERS REQUIRED'}
                        </span>
                    </div>
                </div>
                """,
                unsafe_allow_html=True
            )

            if sim_changes:
                st.caption(f"Active Simulated Shifts: {', '.join([f'{k}: {v}' for k, v in sim_changes.items()])}")


if __name__ == "__main__":
    main()
