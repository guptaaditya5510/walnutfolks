#!/bin/bash

# Test script for WalnutFolks Transaction Webhook Service
BASE_URL="http://localhost:5000"

echo "🧪 Testing WalnutFolks Transaction Webhook Service"
echo "=================================================="
echo ""

# Test 1: Health Check
echo "1️⃣ Testing Health Check..."
curl -s "$BASE_URL/" | python3 -m json.tool
echo ""
echo ""

# Test 2: Send a webhook
echo "2️⃣ Sending a test webhook..."
TRANSACTION_ID="txn_test_$(date +%s)"
curl -X POST "$BASE_URL/v1/webhooks/transactions" \
  -H "Content-Type: application/json" \
  -d "{
    \"transaction_id\": \"$TRANSACTION_ID\",
    \"source_account\": \"acc_user_789\",
    \"destination_account\": \"acc_merchant_456\",
    \"amount\": 1500,
    \"currency\": \"INR\"
  }"
echo ""
echo ""

# Test 3: Check transaction status immediately (should be PROCESSING)
echo "3️⃣ Checking transaction status (should be PROCESSING)..."
sleep 2
curl -s "$BASE_URL/v1/transactions/$TRANSACTION_ID" | python3 -m json.tool
echo ""
echo ""

# Test 4: Wait and check again (should be PROCESSED after ~30 seconds)
echo "4️⃣ Waiting 32 seconds for processing to complete..."
sleep 32
echo "Checking transaction status again (should be PROCESSED)..."
curl -s "$BASE_URL/v1/transactions/$TRANSACTION_ID" | python3 -m json.tool
echo ""
echo ""

# Test 5: Test idempotency (send same transaction again)
echo "5️⃣ Testing idempotency (sending same transaction again)..."
curl -X POST "$BASE_URL/v1/webhooks/transactions" \
  -H "Content-Type: application/json" \
  -d "{
    \"transaction_id\": \"$TRANSACTION_ID\",
    \"source_account\": \"acc_user_789\",
    \"destination_account\": \"acc_merchant_456\",
    \"amount\": 1500,
    \"currency\": \"INR\"
  }"
echo ""
echo "Transaction should still be PROCESSED (not duplicated)"
curl -s "$BASE_URL/v1/transactions/$TRANSACTION_ID" | python3 -m json.tool
echo ""
echo ""

echo "✅ Tests completed!"


