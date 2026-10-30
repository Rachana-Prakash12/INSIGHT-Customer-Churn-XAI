"""
Training runner for OmniRetain AI.
Trains and persists benchmark models across Telecom, Bank, and E-Commerce.
"""

from src.model_engine import ModelEngine

if __name__ == "__main__":
    print("Starting automated cross-industry model training and evaluation...")
    engine = ModelEngine()
    results = engine.train_all_domains()
    print("\n================ FINAL BENCHMARK SUMMARY ================")
    for domain, res in results.items():
        print(f"\n[Domain]: {domain.upper()}")
        print(f"  Champion Model: {res['champion_name']}")
        metrics = res['metrics']
        print(f"  PR-AUC:    {metrics['pr_auc']:.4f}")
        print(f"  ROC-AUC:   {metrics['roc_auc']:.4f}")
        print(f"  Recall:    {metrics['recall']:.4f}")
        print(f"  Precision: {metrics['precision']:.4f}")
        print(f"  F1-Score:  {metrics['f1_score']:.4f}")
    print("\nAll models and transformers successfully saved to models/ directory.")
