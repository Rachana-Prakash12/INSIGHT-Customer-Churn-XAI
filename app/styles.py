"""
Dynamic CSS Generation & UI Design System Engine for OmniRetain AI.
Provides scoped CSS variable injection, glassmorphism card styling,
custom badges, and Plotly visual themes based on active domain palette.
"""

from typing import Dict, Any, Optional
import plotly.graph_objects as go


def get_industry_css(theme: Dict[str, Any]) -> str:
    """
    Generates scoped CSS stylesheet injecting dynamic CSS variables
    corresponding to the active industry brand identity.
    """
    primary = theme.get("primary", "#0284C7")
    primary_light = theme.get("primary_light", "#38BDF8")
    primary_hover = theme.get("primary_hover", "#0EA5E9")
    surface = theme.get("surface", "#0F172A")
    surface_card = theme.get("surface_card", "#1E293B")
    surface_light = theme.get("surface_light", "#334155")
    border = theme.get("border", "rgba(56, 189, 248, 0.2)")
    border_subtle = theme.get("border_subtle", "rgba(255, 255, 255, 0.08)")
    badge_bg = theme.get("badge_bg", "rgba(14, 165, 233, 0.15)")
    badge_text = theme.get("badge_text", "#38BDF8")
    accent_glow = theme.get("accent_glow", "rgba(2, 132, 199, 0.35)")
    danger = theme.get("danger", "#EF4444")
    warning = theme.get("warning", "#F59E0B")
    safe = theme.get("safe", "#10B981")
    text_main = theme.get("text_main", "#F8FAFC")
    text_muted = theme.get("text_muted", "#94A3B8")

    css = f"""
    <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');

    :root {{
        --primary: {primary};
        --primary-light: {primary_light};
        --primary-hover: {primary_hover};
        --surface: {surface};
        --surface-card: {surface_card};
        --surface-light: {surface_light};
        --border: {border};
        --border-subtle: {border_subtle};
        --badge-bg: {badge_bg};
        --badge-text: {badge_text};
        --accent-glow: {accent_glow};
        --danger: {danger};
        --warning: {warning};
        --safe: {safe};
        --text-main: {text_main};
        --text-muted: {text_muted};
        --radius-lg: 16px;
        --radius-md: 12px;
        --radius-sm: 8px;
        --shadow-card: 0 10px 30px -10px rgba(0, 0, 0, 0.5), 0 0 0 1px {border_subtle};
        --shadow-glow: 0 0 25px {accent_glow};
    }}

    /* Global Typography & Background */
    html, body, [class*="css"], .stApp {{
        font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif !important;
        background-color: {surface} !important;
        color: var(--text-main) !important;
    }}

    /* Sidebar Styling */
    section[data-testid="stSidebar"] {{
        background: linear-gradient(180deg, {surface} 0%, {surface_card} 100%) !important;
        border-right: 1px solid var(--border-subtle) !important;
    }}

    /* Headers */
    h1, h2, h3, h4, h5, h6 {{
        font-family: 'Plus Jakarta Sans', sans-serif !important;
        color: var(--text-main) !important;
        font-weight: 700 !important;
        letter-spacing: -0.02em !important;
    }}

    /* Modern Glassmorphic Cards */
    .glass-card {{
        background: rgba(30, 41, 59, 0.65);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-lg);
        padding: 24px;
        box-shadow: var(--shadow-card);
        transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
        margin-bottom: 20px;
        position: relative;
        overflow: hidden;
    }}

    .glass-card:hover {{
        border-color: var(--border);
        box-shadow: var(--shadow-glow), var(--shadow-card);
        transform: translateY(-2px);
    }}

    .glass-card::before {{
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 2px;
        background: linear-gradient(90deg, transparent, var(--primary), transparent);
        opacity: 0.6;
    }}

    /* KPI Metric Cards */
    .kpi-container {{
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;
        margin-bottom: 24px;
    }}

    @media (max-width: 1024px) {{
        .kpi-container {{
            grid-template-columns: repeat(2, 1fr);
        }}
    }}

    @media (max-width: 640px) {{
        .kpi-container {{
            grid-template-columns: 1fr;
        }}
    }}

    .kpi-card {{
        background: {surface_card};
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-md);
        padding: 20px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        box-shadow: var(--shadow-card);
        transition: all 0.2s ease-in-out;
        position: relative;
    }}

    .kpi-card:hover {{
        border-color: var(--primary);
        box-shadow: 0 4px 20px {accent_glow};
    }}

    .kpi-title {{
        font-size: 0.85rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--text-muted);
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
    }}

    .kpi-value {{
        font-size: 2.1rem;
        font-weight: 800;
        color: var(--text-main);
        line-height: 1.1;
        margin-bottom: 6px;
        font-family: 'JetBrains Mono', monospace;
    }}

    .kpi-subtitle {{
        font-size: 0.8rem;
        color: var(--text-muted);
        display: flex;
        align-items: center;
        gap: 6px;
    }}

    .badge-pill {{
        display: inline-flex;
        align-items: center;
        padding: 4px 10px;
        border-radius: 9999px;
        font-size: 0.75rem;
        font-weight: 600;
        background: var(--badge-bg);
        color: var(--badge-text);
        border: 1px solid var(--border);
    }}

    .badge-danger {{
        background: rgba(239, 68, 68, 0.15);
        color: #F87171;
        border: 1px solid rgba(239, 68, 68, 0.3);
    }}

    .badge-safe {{
        background: rgba(16, 185, 129, 0.15);
        color: #34D399;
        border: 1px solid rgba(16, 185, 129, 0.3);
    }}

    .badge-warning {{
        background: rgba(245, 158, 11, 0.15);
        color: #FBBF24;
        border: 1px solid rgba(245, 158, 11, 0.3);
    }}

    /* Prescriptive Action Card */
    .action-card {{
        background: {surface_card};
        border: 1px solid var(--border-subtle);
        border-left: 4px solid var(--primary);
        border-radius: var(--radius-md);
        padding: 18px 22px;
        margin-bottom: 14px;
        transition: all 0.2s ease;
    }}

    .action-card:hover {{
        border-color: var(--border);
        border-left-color: var(--primary-light);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        transform: translateX(3px);
    }}

    .action-header {{
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 8px;
    }}

    .action-title {{
        font-size: 1.05rem;
        font-weight: 700;
        color: var(--text-main);
    }}

    .action-body {{
        font-size: 0.92rem;
        color: #CBD5E1;
        line-height: 1.5;
        margin-bottom: 12px;
    }}

    .action-footer {{
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
        font-size: 0.8rem;
    }}

    /* Streamlit Tabs Customization */
    .stTabs [data-baseweb="tab-list"] {{
        gap: 12px;
        background: rgba(15, 23, 42, 0.6);
        padding: 6px;
        border-radius: var(--radius-md);
        border: 1px solid var(--border-subtle);
    }}

    .stTabs [data-baseweb="tab"] {{
        border-radius: var(--radius-sm);
        padding: 10px 20px;
        color: var(--text-muted) !important;
        font-weight: 600;
        border: none !important;
        transition: all 0.2s ease;
    }}

    .stTabs [aria-selected="true"] {{
        background: var(--primary) !important;
        color: #FFFFFF !important;
        box-shadow: 0 4px 15px var(--accent-glow) !important;
    }}

    /* Streamlit Form Controls */
    .stSelectbox, .stSlider, .stTextInput {{
        color: var(--text-main);
    }}

    /* Custom Streamlit Buttons */
    .stButton>button {{
        background: linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%) !important;
        color: #FFFFFF !important;
        border: 1px solid var(--border) !important;
        border-radius: var(--radius-sm) !important;
        padding: 10px 24px !important;
        font-weight: 600 !important;
        box-shadow: 0 4px 15px var(--accent-glow) !important;
        transition: all 0.25s ease !important;
    }}

    .stButton>button:hover {{
        transform: translateY(-2px) !important;
        box-shadow: 0 6px 25px var(--accent-glow) !important;
    }}

    /* Header Brand Banner */
    .brand-banner {{
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px 24px;
        background: linear-gradient(90deg, {surface_card} 0%, rgba(15, 23, 42, 0.4) 100%);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-lg);
        margin-bottom: 24px;
    }}

    .brand-title {{
        font-size: 1.6rem;
        font-weight: 800;
        background: linear-gradient(135deg, #FFFFFF 0%, var(--primary-light) 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        margin: 0;
    }}

    .brand-subtitle {{
        font-size: 0.88rem;
        color: var(--text-muted);
        margin-top: 4px;
    }}
    </style>
    """
    return css


def apply_plotly_theme(fig: go.Figure, theme: Dict[str, Any], height: Optional[int] = None) -> go.Figure:
    """
    Applies custom industry styling to any Plotly figure.
    Eliminates default styles, guarantees contrast, and provides crisp gridlines.
    """
    surface_card = theme.get("surface_card", "#1E293B")
    text_main = theme.get("text_main", "#F8FAFC")
    text_muted = theme.get("text_muted", "#94A3B8")
    border_subtle = theme.get("border_subtle", "rgba(255, 255, 255, 0.08)")

    fig.update_layout(
        template="plotly_dark",
        paper_bgcolor="rgba(0,0,0,0)",
        plot_bgcolor="rgba(0,0,0,0)",
        font=dict(
            family="Plus Jakarta Sans, sans-serif",
            size=12,
            color=text_main
        ),
        margin=dict(l=30, r=30, t=50, b=40),
        legend=dict(
            font=dict(color=text_muted),
            bgcolor="rgba(0,0,0,0)",
            bordercolor=border_subtle,
            borderwidth=1
        ),
        xaxis=dict(
            gridcolor="rgba(255, 255, 255, 0.06)",
            zerolinecolor="rgba(255, 255, 255, 0.12)",
            tickfont=dict(color=text_muted, size=11),
            title_font=dict(color=text_main, size=12)
        ),
        yaxis=dict(
            gridcolor="rgba(255, 255, 255, 0.06)",
            zerolinecolor="rgba(255, 255, 255, 0.12)",
            tickfont=dict(color=text_muted, size=11),
            title_font=dict(color=text_main, size=12)
        )
    )

    if height:
        fig.update_layout(height=height)

    return fig


def render_kpi_card_html(title: str, value: str, subtitle: str, icon: str, badge_text: str = "", badge_type: str = "normal") -> str:
    """
    Generates HTML for a polished glassmorphic KPI metric card.
    """
    badge_cls = "badge-pill"
    if badge_type == "danger":
        badge_cls += " badge-danger"
    elif badge_type == "safe":
        badge_cls += " badge-safe"
    elif badge_type == "warning":
        badge_cls += " badge-warning"

    badge_html = f'<span class="{badge_cls}">{badge_text}</span>' if badge_text else ""

    return f"""
    <div class="kpi-card">
        <div class="kpi-title">
            <span>{icon} {title}</span>
            {badge_html}
        </div>
        <div class="kpi-value">{value}</div>
        <div class="kpi-subtitle">{subtitle}</div>
    </div>
    """


def render_action_card_html(
    title: str,
    action: str,
    impact: str,
    department: str,
    urgency: str,
    feature: str
) -> str:
    """
    Generates HTML for an executive Prescriptive Recourse strategy card.
    """
    urgency_badge = "badge-pill"
    if urgency in ["Immediate", "High"]:
        urgency_badge += " badge-danger"
    elif urgency == "Medium":
        urgency_badge += " badge-warning"
    else:
        urgency_badge += " badge-safe"

    return f"""
    <div class="action-card">
        <div class="action-header">
            <div class="action-title">{title}</div>
            <span class="{urgency_badge}">Urgency: {urgency}</span>
        </div>
        <div class="action-body">{action}</div>
        <div class="action-footer">
            <span class="badge-pill"><strong>Trigger Feature:</strong> {feature}</span>
            <span class="badge-pill badge-safe"><strong>Projected Lift:</strong> {impact}</span>
            <span class="badge-pill"><strong>Owner:</strong> {department}</span>
        </div>
    </div>
    """
