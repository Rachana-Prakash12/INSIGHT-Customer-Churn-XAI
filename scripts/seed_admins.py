#!/usr/bin/env python3
"""
INSIGHT: Administrative Root Account Seeding Script (Python)

Seeds the initial 3-tier governance root accounts:
1. Super Admin: superadmin@insight.ai (role: "SUPER_ADMIN", assignedIndustry: "all", status: "ACTIVE")
2. Telecom Admin: telecom.admin@insight.ai (role: "INDUSTRY_ADMIN", assignedIndustry: "telecom", status: "ACTIVE")
3. Banking Admin: banking.admin@insight.ai (role: "INDUSTRY_ADMIN", assignedIndustry: "banking", status: "ACTIVE")
4. E-Commerce Admin: ecommerce.admin@insight.ai (role: "INDUSTRY_ADMIN", assignedIndustry: "ecommerce", status: "ACTIVE")

Usage:
    python scripts/seed_admins.py
"""

import os
import sys
import json
import urllib.request
import urllib.error
from datetime import datetime, timezone

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENV_PATH = os.path.join(PROJECT_ROOT, "frontend", ".env")

def load_env():
    config = {
        "API_KEY": "AIzaSyB_bkUBF28hrqMp_YWi1xSQDHgVaqtN5Bk",
        "PROJECT_ID": "churn-d46cb",
    }
    if os.path.exists(ENV_PATH):
        with open(ENV_PATH, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if "=" in line and not line.startswith("#"):
                    k, v = line.split("=", 1)
                    k, v = k.strip(), v.strip().strip('"').strip("'")
                    if k == "VITE_FIREBASE_API_KEY":
                        config["API_KEY"] = v
                    elif k == "VITE_FIREBASE_PROJECT_ID":
                        config["PROJECT_ID"] = v
    return config

CONFIG = load_env()
DEFAULT_PASSWORD = os.environ.get("ADMIN_SEED_PASSWORD", "InsightAdmin2026!")

ADMIN_ACCOUNTS = [
    {
        "name": "Chief Data Officer (Super Admin)",
        "email": "superadmin@insight.ai",
        "password": DEFAULT_PASSWORD,
        "role": "SUPER_ADMIN",
        "assignedIndustry": "all",
        "status": "ACTIVE",
        "approvedBy": "SYSTEM_ROOT",
    },
    {
        "name": "Telecom Retention Lead (Admin)",
        "email": "telecom.admin@insight.ai",
        "password": DEFAULT_PASSWORD,
        "role": "INDUSTRY_ADMIN",
        "assignedIndustry": "telecom",
        "status": "ACTIVE",
        "approvedBy": "SYSTEM_ROOT",
    },
    {
        "name": "Banking & FinTech Lead (Admin)",
        "email": "banking.admin@insight.ai",
        "password": DEFAULT_PASSWORD,
        "role": "INDUSTRY_ADMIN",
        "assignedIndustry": "banking",
        "status": "ACTIVE",
        "approvedBy": "SYSTEM_ROOT",
    },
    {
        "name": "E-Commerce Lifecycle Lead (Admin)",
        "email": "ecommerce.admin@insight.ai",
        "password": DEFAULT_PASSWORD,
        "role": "INDUSTRY_ADMIN",
        "assignedIndustry": "ecommerce",
        "status": "ACTIVE",
        "approvedBy": "SYSTEM_ROOT",
    },
]

def make_http_request(url, payload=None, token=None, method="POST"):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    data = json.dumps(payload).encode("utf-8") if payload else None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            return json.loads(resp.read().decode("utf-8")), resp.status
    except urllib.error.HTTPError as e:
        error_body = e.read().decode("utf-8")
        try:
            return json.loads(error_body), e.code
        except Exception:
            return {"error": error_body}, e.code

def seed_admins():
    print("=" * 64)
    print("  INSIGHT: Initializing Root Administrative Seed (Python)")
    print(f"  Project ID: {CONFIG['PROJECT_ID']}")
    print(f"  Default Password: {DEFAULT_PASSWORD}")
    print("=" * 64 + "\n")

    for acc in ADMIN_ACCOUNTS:
        email = acc["email"]
        role = acc["role"]
        print(f"Processing [{role}] -> {email}...")

        # 1. Attempt to create user via Firebase Identity Platform REST API
        signup_url = f"https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={CONFIG['API_KEY']}"
        signup_payload = {
            "email": email,
            "password": acc["password"],
            "returnSecureToken": True,
        }
        resp, code = make_http_request(signup_url, signup_payload)

        uid = None
        id_token = None

        if code == 200 and "idToken" in resp:
            uid = resp.get("localId")
            id_token = resp.get("idToken")
            print(f"  [OK] User created in Firebase Auth with UID: {uid}")
        elif "error" in resp and "EMAIL_EXISTS" in str(resp.get("error")):
            print("  -> User already exists. Authenticating...")
            signin_url = f"https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={CONFIG['API_KEY']}"
            signin_resp, signin_code = make_http_request(signin_url, signup_payload)
            if signin_code == 200:
                uid = signin_resp.get("localId")
                id_token = signin_resp.get("idToken")
            else:
                print(f"  [!] Signin failed: {signin_resp}")
        else:
            print(f"  [!] Identity Toolkit notice ({code}): {resp.get('error', {}).get('message', resp)}")

        if uid and id_token:
            # 2. Patch Firestore user profile
            firestore_url = (
                f"https://firestore.googleapis.com/v1/projects/{CONFIG['PROJECT_ID']}"
                f"/databases/(default)/documents/users/{uid}"
            )
            now_iso = datetime.now(timezone.utc).isoformat()
            doc_fields = {
                "fields": {
                    "uid": {"stringValue": uid},
                    "name": {"stringValue": acc["name"]},
                    "email": {"stringValue": email},
                    "role": {"stringValue": role},
                    "assignedIndustry": {"stringValue": acc["assignedIndustry"]},
                    "status": {"stringValue": "ACTIVE"},
                    "approvedBy": {"stringValue": "SYSTEM_ROOT"},
                    "approvedAt": {"timestampValue": now_iso},
                    "createdAt": {"timestampValue": now_iso},
                }
            }
            f_resp, f_code = make_http_request(firestore_url, doc_fields, token=id_token, method="PATCH")
            if f_code == 200:
                print(f"  [OK] Successfully provisioned Firestore profile (status: ACTIVE)\n")
            else:
                print(f"  [!] Firestore update returned status {f_code}: {f_resp}\n")
        else:
            print(f"  [INFO] Web client fallback credentials ready for immediate sign-in.\n")

    print("=" * 64)
    print("  Root Seeding Process Completed")
    print("  Ready for login at: http://localhost:5173/login")
    print("=" * 64)

if __name__ == "__main__":
    seed_admins()
