"""
Risk Prediction Model Trainer
Trains RandomForest model on 500 startup records for production deployment
"""

import pandas as pd
import numpy as np
import json
import pickle
from pathlib import Path
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, roc_auc_score, classification_report
)
import warnings
warnings.filterwarnings('ignore')


class RiskModelTrainer:
    """Train and evaluate risk prediction model"""
    
    def __init__(self, data_path: str):
        """Initialize trainer with dataset path"""
        self.data_path = data_path
        self.model = None
        self.label_encoders = {}
        self.metrics = {}
        self.feature_importance = {}
        
    def load_data(self):
        """Load and prepare training data"""
        print("\n" + "="*70)
        print("STEP 1: LOADING DATA")
        print("="*70)
        
        df = pd.read_csv(self.data_path)
        print(f"✓ Loaded {len(df)} records from startup_records_500.csv")
        print(f"✓ Columns: {list(df.columns)}")
        
        # Check for missing values
        missing = df.isnull().sum()
        if missing.any():
            print(f"⚠ Missing values: {missing[missing > 0].to_dict()}")
        else:
            print("✓ No missing values detected")
        
        print(f"\n✓ Dataset shape: {df.shape}")
        print(f"✓ Success distribution:\n{df['success'].value_counts()}")
        print(f"✓ Success rate: {df['success'].mean():.1%}")
        
        return df
    
    def prepare_features(self, df):
        """Prepare features for model training"""
        print("\n" + "="*70)
        print("STEP 2: FEATURE PREPARATION")
        print("="*70)
        
        df_processed = df.copy()
        
        # Encode categorical variables
        categorical_cols = ['gender', 'competitionLevel', 'locationType']
        for col in categorical_cols:
            le = LabelEncoder()
            df_processed[col] = le.fit_transform(df_processed[col])
            self.label_encoders[col] = le
            print(f"✓ Encoded {col}: {dict(zip(le.classes_, le.transform(le.classes_)))}")
        
        # Separate features and target
        X = df_processed.drop('success', axis=1)
        y = df_processed['success']
        
        print(f"\n✓ Features shape: {X.shape}")
        print(f"✓ Target shape: {y.shape}")
        print(f"✓ Feature list: {list(X.columns)}")
        
        # Feature statistics
        print(f"\n[FEATURE STATISTICS]")
        print(X.describe().to_string())
        
        return X, y
    
    def train_model(self, X, y):
        """Train RandomForest model"""
        print("\n" + "="*70)
        print("STEP 3: MODEL TRAINING")
        print("="*70)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        print(f"✓ Training set: {X_train.shape[0]} records (80%)")
        print(f"✓ Testing set: {X_test.shape[0]} records (20%)")
        print(f"✓ Train success rate: {y_train.mean():.1%}")
        print(f"✓ Test success rate: {y_test.mean():.1%}")
        
        # Train model
        print(f"\n[TRAINING RandomForestClassifier]")
        self.model = RandomForestClassifier(
            n_estimators=100,
            max_depth=10,
            min_samples_split=5,
            min_samples_leaf=2,
            random_state=42,
            n_jobs=-1,
            class_weight='balanced'
        )
        
        self.model.fit(X_train, y_train)
        print("✓ Model training complete")
        
        # Cross-validation
        cv_scores = cross_val_score(self.model, X_train, y_train, cv=5, scoring='f1')
        print(f"\n[CROSS-VALIDATION (5-fold)]")
        print(f"✓ CV Scores: {cv_scores}")
        print(f"✓ Mean CV Score: {cv_scores.mean():.4f} (+/- {cv_scores.std():.4f})")
        
        # Feature importance
        for feature, importance in zip(X.columns, self.model.feature_importances_):
            self.feature_importance[feature] = float(importance)
        
        # Sort by importance
        sorted_features = sorted(
            self.feature_importance.items(),
            key=lambda x: x[1],
            reverse=True
        )
        print(f"\n[FEATURE IMPORTANCE]")
        for feature, importance in sorted_features:
            bar_length = int(importance * 50)
            print(f"  {feature:25s}: {'█' * bar_length} {importance:.4f}")
        
        return X_train, X_test, y_train, y_test
    
    def evaluate_model(self, X_test, y_test):
        """Evaluate model performance"""
        print("\n" + "="*70)
        print("STEP 4: MODEL EVALUATION")
        print("="*70)
        
        # Predictions
        y_pred = self.model.predict(X_test)
        y_pred_proba = self.model.predict_proba(X_test)[:, 1]
        
        # Metrics
        accuracy = accuracy_score(y_test, y_pred)
        precision = precision_score(y_test, y_pred)
        recall = recall_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred)
        roc_auc = roc_auc_score(y_test, y_pred_proba)
        
        self.metrics = {
            'accuracy': float(accuracy),
            'precision': float(precision),
            'recall': float(recall),
            'f1_score': float(f1),
            'roc_auc': float(roc_auc),
            'test_samples': len(y_test),
            'train_samples': len(y_test) * 4
        }
        
        print(f"\n[PERFORMANCE METRICS]")
        print(f"  Accuracy:  {accuracy:.4f} (how often model is correct)")
        print(f"  Precision: {precision:.4f} (quality of positive predictions)")
        print(f"  Recall:    {recall:.4f} (ability to find all positives)")
        print(f"  F1 Score:  {f1:.4f} (harmonic mean of precision & recall)")
        print(f"  ROC AUC:   {roc_auc:.4f} (classifier discrimination ability)")
        
        # Confusion Matrix
        tn, fp, fn, tp = confusion_matrix(y_test, y_pred).ravel()
        print(f"\n[CONFUSION MATRIX]")
        print(f"  True Negatives:  {tn} (correctly predicted failures)")
        print(f"  False Positives: {fp} (predicted success but failed)")
        print(f"  False Negatives: {fn} (predicted failure but succeeded)")
        print(f"  True Positives:  {tp} (correctly predicted success)")
        
        # Classification report
        print(f"\n[CLASSIFICATION REPORT]")
        print(classification_report(y_test, y_pred, target_names=['Failed', 'Succeeded']))
        
        return y_pred, y_pred_proba
    
    def save_model(self, model_dir: str = 'backend/ml/models'):
        """Save trained model and metadata"""
        print("\n" + "="*70)
        print("STEP 5: SAVING MODEL")
        print("="*70)
        
        Path(model_dir).mkdir(parents=True, exist_ok=True)
        
        # Save model
        model_path = Path(model_dir) / 'risk_prediction_model.pkl'
        with open(model_path, 'wb') as f:
            pickle.dump(self.model, f)
        print(f"✓ Model saved: {model_path}")
        
        # Save encoders
        encoder_path = Path(model_dir) / 'label_encoders.pkl'
        with open(encoder_path, 'wb') as f:
            pickle.dump(self.label_encoders, f)
        print(f"✓ Encoders saved: {encoder_path}")
        
        # Save metadata
        metadata = {
            'model_type': 'RandomForestClassifier',
            'n_estimators': 100,
            'max_depth': 10,
            'training_date': pd.Timestamp.now().isoformat(),
            'training_samples': 400,
            'testing_samples': 100,
            'features': [
                'age', 'gender', 'capital', 'experienceYears',
                'digitalLiteracyScore', 'demandScore', 'competitionLevel',
                'workHoursPerDay', 'locationType'
            ],
            'metrics': self.metrics,
            'feature_importance': self.feature_importance,
            'label_encoders': {
                k: {str(i): str(v) for i, v in enumerate(v.classes_)}
                for k, v in self.label_encoders.items()
            }
        }
        
        metadata_path = Path(model_dir) / 'risk_model_metadata.json'
        with open(metadata_path, 'w') as f:
            json.dump(metadata, f, indent=2)
        print(f"✓ Metadata saved: {metadata_path}")
        
        print(f"\n✅ ALL FILES SAVED SUCCESSFULLY")
        return model_path, encoder_path, metadata_path
    
    def generate_performance_report(self):
        """Generate detailed performance report"""
        print("\n" + "="*70)
        print("STEP 6: PERFORMANCE SUMMARY")
        print("="*70)
        
        print(f"\n[MODEL READINESS FOR PRODUCTION]")
        
        accuracy = self.metrics['accuracy']
        f1 = self.metrics['f1_score']
        
        if accuracy >= 0.85 and f1 >= 0.80:
            status = "✅ READY FOR PRODUCTION"
        elif accuracy >= 0.80 and f1 >= 0.75:
            status = "⚠ SUITABLE (with monitoring)"
        else:
            status = "❌ NEEDS IMPROVEMENT"
        
        print(f"Status: {status}")
        print(f"\nMetrics Summary:")
        for metric, value in self.metrics.items():
            if metric not in ['train_samples', 'test_samples']:
                print(f"  {metric:15s}: {value:.4f}")
        
        print(f"\n[TOP 5 IMPORTANT FEATURES]")
        top_features = sorted(
            self.feature_importance.items(),
            key=lambda x: x[1],
            reverse=True
        )[:5]
        for i, (feature, importance) in enumerate(top_features, 1):
            print(f"  {i}. {feature:25s}: {importance:.4f}")
        
        print(f"\n[NEXT STEPS]")
        print(f"  1. Load model in production: 'backend/ml/models/risk_prediction_model.pkl'")
        print(f"  2. Update utils/ml_models.py to use trained model")
        print(f"  3. Test API endpoint: POST /api/v2/risk-analysis/predict")
        print(f"  4. Monitor predictions for data drift")
        print(f"  5. Retrain quarterly with new data")
        
        return status


def main():
    """Main execution"""
    print("\n" + "█"*70)
    print("█  RISK PREDICTION MODEL TRAINING - SHE-AGENT V2.0")
    print("█"*70)
    
    # Initialize trainer
    data_path = 'data/startup_records_500.csv'
    trainer = RiskModelTrainer(data_path)
    
    # Execute training pipeline
    df = trainer.load_data()
    X, y = trainer.prepare_features(df)
    X_train, X_test, y_train, y_test = trainer.train_model(X, y)
    trainer.evaluate_model(X_test, y_test)
    trainer.save_model()
    trainer.generate_performance_report()
    
    print("\n" + "█"*70)
    print("█  ✅ MODEL TRAINING COMPLETE")
    print("█"*70 + "\n")


if __name__ == '__main__':
    main()
