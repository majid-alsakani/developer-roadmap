"""Reference solutions for SQL practice. Keep beside sql_practice.py."""
import sys
from sql_practice import run_tests

CUSTOMER_TOTALS = """
SELECT c.customer_id, COALESCE(SUM(o.amount_cents),0)
FROM customers AS c
LEFT JOIN orders AS o
  ON o.tenant=c.tenant AND o.customer_id=c.customer_id AND o.state='paid'
WHERE c.tenant=?
GROUP BY c.tenant,c.customer_id
ORDER BY c.customer_id ASC
"""

PAID_ORDERS = """
SELECT order_id, amount_cents
FROM orders
WHERE tenant=? AND state='paid'
ORDER BY amount_cents DESC, order_id ASC
"""

PENDING_CUSTOMERS = """
SELECT customer_id, COUNT(*) AS pending_count
FROM orders
WHERE tenant=? AND state='pending'
GROUP BY customer_id
HAVING COUNT(*)>=2
ORDER BY pending_count DESC, customer_id ASC
"""


def transfer_stock(conn, source, target, quantity):
    if type(quantity) is not int or not 1 <= quantity <= 2**63-1 or source == target:
        raise ValueError("Invalid transfer")
    if not isinstance(source,str) or not isinstance(target,str) or not source or not target:
        raise ValueError("Invalid locations")
    # The conditional debit prevents an insufficient balance from committing.
    # Use an explicit transaction, including when the connection is in autocommit mode.
    conn.execute("BEGIN IMMEDIATE")
    try:
        debit=conn.execute(
            "UPDATE stock SET quantity=quantity-? WHERE location=? AND quantity>=?",
            (quantity,source,quantity))
        if debit.rowcount!=1:
            raise ValueError("Missing source or insufficient stock")
        credit=conn.execute(
            "UPDATE stock SET quantity=quantity+? WHERE location=? AND quantity<=?",
            (quantity,target,2**63-1-quantity))
        if credit.rowcount!=1:
            raise ValueError("Missing target or destination overflow")
        conn.execute("COMMIT")
    except BaseException:
        if conn.in_transaction:
            conn.execute("ROLLBACK")
        raise


if __name__=="__main__":
    sys.exit(run_tests(sys.modules[__name__]))
