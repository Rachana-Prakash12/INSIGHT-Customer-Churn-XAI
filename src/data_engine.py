"""
Universal Data Processing & Feature Pipeline Engine for OmniRetain AI.
Handles cross-industry ingestion, data hygiene, robust scaling,
categorical encoding, and leak-free stratified preprocessing.
"""

import os
from typing import Dict, Any, Tuple, List, Optional
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import RobustScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
import joblib

from config.domains import DOMAINS


class DomainPreprocessor:
    """
    Stateful preprocessor for a specific domain. Holds fitted encoders,
    scalers, imputers, and generated feature names.
    """

    def __init__(self, domain_cfg: Dict[str, Any]):
        self.domain_id = domain_cfg["id"]
        self.num_cols = list(domain_cfg["numeric_features"])
        self.cat_cols = list(domain_cfg["categorical_features"])
        
        self.num_imputer = SimpleImputer(strategy="median")
        self.cat_imputer = SimpleImputer(strategy="most_frequent")
        self.scaler = RobustScaler()
        self.encoder = OneHotEncoder(handle_unknown="ignore", sparse_output=False)
        
        self.feature_names: List[str] = []
        self.is_fitted: bool = False

    def fit(self, X: pd.DataFrame) -> "DomainPreprocessor":
        """Fits imputers, scaler, and one-hot encoder on training features."""
        # Clean numericals
        X_num = X[self.num_cols].copy()
        X_num_imp = self.num_imputer.fit_transform(X_num)
        self.scaler.fit(X_num_imp)

        # Clean categoricals
        X_cat = X[self.cat_cols].copy().astype(str)
        X_cat_imp = self.cat_imputer.fit_transform(X_cat)
        self.encoder.fit(X_cat_imp)

        # Compute output feature names
        cat_features = self.encoder.get_feature_names_out(self.cat_cols).tolist()
        self.feature_names = self.num_cols + cat_features
        self.is_fitted = True
        return self

    def transform(self, X: pd.DataFrame) -> pd.DataFrame:
        """Transforms input DataFrame into processed feature DataFrame."""
        if not self.is_fitted:
            raise ValueError(f"DomainPreprocessor for {self.domain_id} is not fitted yet.")

        # Impute and scale numeric features
        X_num = X[self.num_cols].copy()
        X_num_imp = self.num_imputer.transform(X_num)
        X_num_scaled = self.scaler.transform(X_num_imp)

        # Impute and encode categorical features
        X_cat = X[self.cat_cols].copy().astype(str)
        X_cat_imp = self.cat_imputer.transform(X_cat)
        X_cat_enc = self.encoder.transform(X_cat_imp)

        # Concatenate horizontally
        X_all = np.hstack([X_num_scaled, X_cat_enc])
        return pd.DataFrame(X_all, columns=self.feature_names, index=X.index)

    def fit_transform(self, X: pd.DataFrame) -> pd.DataFrame:
        return self.fit(X).transform(X)


class DataEngine:
    """
    Universal dataset loader, sanitizer, and pipeline manager.
    """

    def __init__(self, data_dir: str = "data", models_dir: str = "models"):
        self.data_dir = data_dir
        self.models_dir = models_dir
        os.makedirs(self.data_dir, exist_ok=True)
        os.makedirs(self.models_dir, exist_ok=True)

    def load_raw_dataset(self, domain_id: str) -> pd.DataFrame:
        """
        Loads the dataset for the requested domain with proper fallback support.
        Injects synthetic IDs if missing (e.g. for e-commerce).
        """
        if domain_id not in DOMAINS:
            raise ValueError(f"Unknown domain: {domain_id}")

        cfg = DOMAINS[domain_id]
        path = cfg["dataset_path"]
        if not os.path.exists(path):
            fallback = cfg.get("fallback_dataset_path", "")
            if os.path.exists(fallback):
                path = fallback
            else:
                raise FileNotFoundError(f"Dataset not found for domain {domain_id} at {path} or {fallback}")

        df = pd.read_csv(path)
        id_col = cfg["id_column"]

        # Ensure ID column exists
        if id_col not in df.columns:
            # Case-insensitive match or generate
            matched = [c for c in df.columns if c.lower() == id_col.lower()]
            if matched:
                df = df.rename(columns={matched[0]: id_col})
            else:
                # Synthesize standard IDs
                df[id_col] = [f"{domain_id.upper()}-{10000 + i}" for i in range(len(df))]

        return df

    def clean_dataset(self, df: pd.DataFrame, domain_id: str) -> Tuple[pd.DataFrame, pd.Series, pd.Series]:
        """
        Performs hygiene cleaning, type coercions, missing value handling,
        and target mapping. Returns (cleaned_features_df, target_series, id_series).
        """
        cfg = DOMAINS[domain_id]
        df = df.copy()
        id_col = cfg["id_column"]
        target_col = cfg["target_column"]

        # Case-insensitive target column match if needed
        if target_col not in df.columns:
            matches = [c for c in df.columns if c.lower() == target_col.lower()]
            if matches:
                df = df.rename(columns={matches[0]: target_col})
            else:
                raise KeyError(f"Target column {target_col} missing in {domain_id} dataset")

        # 1. Domain-specific Hygiene
        if domain_id == "telecom":
            # TotalCharges blank string fix
            if "TotalCharges" in df.columns:
                df["TotalCharges"] = pd.to_numeric(df["TotalCharges"].astype(str).str.strip(), errors="coerce")
                median_tc = df["TotalCharges"].median()
                df["TotalCharges"] = df["TotalCharges"].fillna(median_tc)

        elif domain_id == "bank":
            # Drop redundant identifiers if present
            for col_to_drop in ["RowNumber", "row_number", "Surname", "surname"]:
                if col_to_drop in df.columns:
                    df = df.drop(columns=[col_to_drop])

        elif domain_id == "ecommerce":
            # Impute specific missing numeric values in raw data if any
            for col in ["Tenure", "DaySinceLastOrder", "WarehouseToHome"]:
                if col in df.columns:
                    df[col] = pd.to_numeric(df[col], errors="coerce")
                    df[col] = df[col].fillna(df[col].median())

        # 2. Extract IDs and Target
        ids = df[id_col].copy()
        raw_target = df[target_col]

        # Map target to 0 and 1
        pos_val = cfg["target_positive_value"]
        if raw_target.dtype == object or isinstance(pos_val, str):
            y = (raw_target.astype(str).str.strip().str.lower() == str(pos_val).lower()).astype(int)
        else:
            y = (raw_target == pos_val).astype(int)

        # 3. Clean Features subset
        feature_cols = cfg["numeric_features"] + cfg["categorical_features"]
        # Ensure numeric features are numeric
        for col in cfg["numeric_features"]:
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors="coerce")
            else:
                df[col] = 0.0

        # Ensure categorical features are strings
        for col in cfg["categorical_features"]:
            if col in df.columns:
                df[col] = df[col].astype(str)
            else:
                df[col] = "Unknown"

        X = df[feature_cols].copy()
        return X, y, ids

    def prepare_data(
        self,
        domain_id: str,
        test_size: float = 0.2,
        random_state: int = 42
    ) -> Dict[str, Any]:
        """
        Loads, cleans, performs leak-free stratified train-test split,
        and fits the DomainPreprocessor strictly on train data.
        Returns a dictionary with all datasets and transformers.
        """
        df_raw = self.load_raw_dataset(domain_id)
        X_raw, y, ids = self.clean_dataset(df_raw, domain_id)
        cfg = DOMAINS[domain_id]

        # Stratified Train/Test Split
        X_train_raw, X_test_raw, y_train, y_test, ids_train, ids_test = train_test_split(
            X_raw,
            y,
            ids,
            test_size=test_size,
            stratify=y,
            random_state=random_state
        )

        # Fit preprocessor strictly on train data
        preprocessor = DomainPreprocessor(cfg)
        X_train_proc = preprocessor.fit_transform(X_train_raw)
        X_test_proc = preprocessor.transform(X_test_raw)

        # Save preprocessor
        prep_path = os.path.join(self.models_dir, f"preprocessor_{domain_id}.pkl")
        joblib.dump(preprocessor, prep_path)

        # Calculate scale_pos_weight for XGBoost / LightGBM
        neg_count = (y_train == 0).sum()
        pos_count = (y_train == 1).sum()
        scale_pos_weight = float(neg_count / max(pos_count, 1))

        return {
            "domain_id": domain_id,
            "raw_full": df_raw,
            "X_train_raw": X_train_raw,
            "X_test_raw": X_test_raw,
            "X_train_proc": X_train_proc,
            "X_test_proc": X_test_proc,
            "y_train": y_train,
            "y_test": y_test,
            "ids_train": ids_train,
            "ids_test": ids_test,
            "preprocessor": preprocessor,
            "scale_pos_weight": scale_pos_weight,
            "feature_names": preprocessor.feature_names
        }


def get_preprocessor(domain_id: str, models_dir: str = "models") -> DomainPreprocessor:
    """Loads a persisted preprocessor."""
    prep_path = os.path.join(models_dir, f"preprocessor_{domain_id}.pkl")
    if not os.path.exists(prep_path):
        engine = DataEngine(models_dir=models_dir)
        data = engine.prepare_data(domain_id)
        return data["preprocessor"]
    return joblib.load(prep_path)
