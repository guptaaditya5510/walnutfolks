from flask import Blueprint
from src.controllers.transaction_controller import TransactionController

router = Blueprint('transaction', __name__)
controller = TransactionController()

# Webhook endpoint
router.add_url_rule(
    '/v1/webhooks/transactions',
    'receive_webhook',
    controller.receive_webhook,
    methods=['POST']
)

# Get transaction status endpoint
router.add_url_rule(
    '/v1/transactions/<transaction_id>',
    'get_transaction',
    controller.get_transaction,
    methods=['GET']
)


