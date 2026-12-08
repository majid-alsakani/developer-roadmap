"""Engineering Academy: SQL and transactional integrity, Python 3.10+.

Edit the three SQL strings and transfer_stock. Run: python sql_practice.py
Uses only sqlite3 and synthetic, in-memory data. No network or credentials.
SQLite behavior is not identical to PostgreSQL, especially under concurrency.
"""
import sqlite3
import sys
import unittest

# SQL 1: Return (customer_id, total_cents) for EVERY customer in the
# specified tenant (one bound ? parameter), including those without orders.
# Count only paid orders, sum amount_cents, sort by customer_id ascending.
CUSTOMER_TOTALS = """
SELECT NULL, NULL WHERE 0 AND ? IS NOT NULL
"""

# SQL 2: Return (order_id, amount_cents) for paid orders in the specified
# tenant (one bound ? parameter), largest amount first, order_id ASC on ties.
PAID_ORDERS = """
SELECT NULL, NULL WHERE 0 AND ? IS NOT NULL
"""

# SQL 3: Return (customer_id, pending_count) for every customer with at least
# two pending orders in the given tenant (one bound ? parameter).
# Sort by pending_count DESC, then customer_id ASC.
PENDING_CUSTOMERS = """
SELECT NULL, NULL WHERE 0 AND ? IS NOT NULL
"""


def transfer_stock(conn, source, target, quantity):
    """Transfer stock between two existing, distinct location IDs.
    Reject invalid/nonpositive quantity or amounts outside signed 64-bit integer range (bool is not an int), missing IDs,
    same location, insufficient source stock or destination overflow with ValueError.
    Use a single transaction: on ANY error, neither balance changes.
    The caller supplies a connection with no active transaction.
    """
    raise NotImplementedError("Implement transfer_stock")


def database():
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys=ON")
    db.executescript("""
      CREATE TABLE customers (
        tenant TEXT NOT NULL, customer_id TEXT NOT NULL,
        PRIMARY KEY (tenant, customer_id)
      );
      CREATE TABLE orders (
        tenant TEXT NOT NULL, order_id TEXT NOT NULL, customer_id TEXT NOT NULL,
        amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
        state TEXT NOT NULL CHECK (state IN ('paid','pending','cancelled')),
        PRIMARY KEY (tenant, order_id),
        FOREIGN KEY (tenant, customer_id) REFERENCES customers(tenant, customer_id)
      );
      CREATE TABLE stock (
        location TEXT PRIMARY KEY,
        quantity INTEGER NOT NULL CHECK(quantity >= 0)
      );
      INSERT INTO customers VALUES
        ('a','c1'),('a','c2'),('a','c3'),('b','c1'),('b','c4');
      INSERT INTO orders VALUES
        ('a','o1','c1',1000,'paid'),('a','o2','c1',300,'paid'),
        ('a','o3','c1',5000,'pending'),('a','o4','c1',500,'pending'),
        ('a','o5','c2',1000,'paid'),('a','o6','c2',900,'cancelled'),
        ('a','o7','c2',200,'pending'),
        ('b','o1','c1',7000,'paid'),('b','o2','c4',50,'pending'),
        ('b','o3','c4',60,'pending');
      INSERT INTO stock VALUES ('north',10),('south',3),('east',0);
    """)
    db.commit()
    return db


class SQLTests(unittest.TestCase):
    def setUp(self):
        self.db = database()
        self.addCleanup(self.db.close)

    def query(self, name, tenant):
        return self.db.execute(getattr(self.impl, name), (tenant,)).fetchall()

    def balances(self):
        return dict(self.db.execute("SELECT location,quantity FROM stock"))

    def test_customer_totals(self):
        self.assertEqual(self.query("CUSTOMER_TOTALS", "a"),
                         [("c1",1300),("c2",1000),("c3",0)])

    def test_customer_tenant_isolation(self):
        self.assertEqual(self.query("CUSTOMER_TOTALS", "b"),
                         [("c1",7000),("c4",0)])

    def test_empty_tenant(self):
        for name in ("CUSTOMER_TOTALS","PAID_ORDERS","PENDING_CUSTOMERS"):
            self.assertEqual(self.query(name, "missing"), [])

    def test_paid_order_sort(self):
        self.assertEqual(self.query("PAID_ORDERS", "a"),
                         [("o1",1000),("o5",1000),("o2",300)])

    def test_paid_isolation(self):
        self.assertEqual(self.query("PAID_ORDERS", "b"), [("o1",7000)])

    def test_pending_group(self):
        self.assertEqual(self.query("PENDING_CUSTOMERS", "a"), [("c1",2)])
        self.assertEqual(self.query("PENDING_CUSTOMERS", "b"), [("c4",2)])

    def test_pending_tie_break(self):
        self.db.execute("INSERT INTO orders VALUES (?,?,?,?,?)", ("a","o8","c2",100,"pending"))
        self.assertEqual(self.query("PENDING_CUSTOMERS", "a"), [("c1",2),("c2",2)])

    def test_transfer(self):
        self.impl.transfer_stock(self.db,"north","south",4)
        self.assertEqual(self.balances(), {"north":6,"south":7,"east":0})
        self.assertFalse(self.db.in_transaction)

    def test_full_balance_transfer(self):
        self.impl.transfer_stock(self.db,"north","east",10)
        self.assertEqual(self.balances(), {"north":0,"south":3,"east":10})

    def test_insufficient(self):
        before=self.balances()
        with self.assertRaises(ValueError):
            self.impl.transfer_stock(self.db,"north","south",11)
        self.assertEqual(self.balances(),before)
        self.assertFalse(self.db.in_transaction)
        self.db.execute("UPDATE stock SET quantity=? WHERE location=?", (2**63-1,"south"))
        self.db.commit()
        before=self.balances()
        with self.assertRaises(ValueError):
            self.impl.transfer_stock(self.db,"north","south",1)
        self.assertEqual(self.balances(),before)
        self.assertFalse(self.db.in_transaction)

    def test_missing_location(self):
        before=self.balances()
        for source,target in (("north","missing"),("missing","south")):
            with self.assertRaises(ValueError):
                self.impl.transfer_stock(self.db,source,target,1)
            self.assertEqual(self.balances(),before)
            self.assertFalse(self.db.in_transaction)

    def test_invalid_quantity(self):
        before=self.balances()
        for quantity in (0,-1,True,1.5,"1",None,2**63):
            with self.subTest(quantity=quantity):
                with self.assertRaises(ValueError):
                    self.impl.transfer_stock(self.db,"north","south",quantity)
                self.assertEqual(self.balances(),before)

    def test_same_location(self):
        before=self.balances()
        with self.assertRaises(ValueError):
            self.impl.transfer_stock(self.db,"north","north",1)
        self.assertEqual(self.balances(),before)

    def test_rollback_after_debit(self):
        self.db.executescript("""
          CREATE TRIGGER reject_credit BEFORE UPDATE ON stock
          WHEN OLD.location='south' AND NEW.quantity > OLD.quantity
          BEGIN SELECT RAISE(ABORT,'synthetic credit failure'); END;
        """)
        before=self.balances()
        with self.assertRaises(sqlite3.DatabaseError):
            self.impl.transfer_stock(self.db,"north","south",2)
        self.assertEqual(self.balances(),before)
        self.assertFalse(self.db.in_transaction)


def run_tests(implementation):
    SQLTests.impl=implementation
    suite=unittest.defaultTestLoader.loadTestsFromTestCase(SQLTests)
    return 0 if unittest.TextTestRunner(verbosity=2).run(suite).wasSuccessful() else 1


if __name__=="__main__":
    sys.exit(run_tests(sys.modules[__name__]))
