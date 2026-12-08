"""Developer Roadmaps | Python practice (Python 3.10+, standard library only).

Edit the three starter functions, then run: python python_practice.py
Do not change the tests. The tests use synthetic data, no network or credentials.
Public tests are practice evidence, not a verified credential.
"""
import asyncio
import sys
import unittest


def summarize_orders(csv_text):
    """Header: order_id,price_cents,quantity (exact order).
    Strip surrounding whitespace from fields. Reject bad field counts, empty IDs,
    non-ASCII-digit numeric fields, negative prices and nonpositive quantities.
    Use the first valid row for each ID; later duplicates are rejected.
    Raise ValueError for a missing or incorrect header.
    Return {"total_cents": int, "accepted": int, "rejected": int}.
    Assume well-formed CSV quoting and reasonably sized integer fields.
    """
    raise NotImplementedError("Implement summarize_orders")


def unique_valid_ids(values):
    """Yield trimmed, nonempty string IDs in first-occurrence order, lazily.
    Ignore nonstrings and repeated IDs. Do not pre-read or mutate the iterable.
    """
    raise NotImplementedError("Implement unique_valid_ids")


async def fetch_all(items, fetch, max_concurrency=3):
    """Call the provided async fetch(item) once per item; preserve input order.
    Limit simultaneous fetches to max_concurrency (positive int, not bool).
    Raise ValueError on invalid limit, even for empty items. If a fetch fails
    or the caller cancels, cancel and await all unfinished sibling tasks,
    then propagate the exception. No real network is used by the tests.
    """
    raise NotImplementedError("Implement fetch_all")


HEADER = "order_id,price_cents,quantity\n"


class OrdersTests(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(self.impl.summarize_orders(HEADER), dict(total_cents=0, accepted=0, rejected=0))

    def test_total(self):
        self.assertEqual(self.impl.summarize_orders(HEADER+"a,1250,2\nb,300,3\n"), dict(total_cents=3400, accepted=2, rejected=0))

    def test_first_valid_duplicate(self):
        self.assertEqual(self.impl.summarize_orders(HEADER+"a,-1,2\na,50,2\na,100,1\n"), dict(total_cents=100, accepted=1, rejected=2))

    def test_invalid_fields(self):
        data=HEADER+"a,1.5,1\nb,10,0\n,10,1\nc,10,1,extra\nd,10\ne,\u0661,1\n"
        self.assertEqual(self.impl.summarize_orders(data), dict(total_cents=0, accepted=0, rejected=6))

    def test_spaces_and_quoted_id(self):
        self.assertEqual(self.impl.summarize_orders(HEADER+'"a,b", 10 , 2\n "ignored",0,1\n'.replace(' "ignored"', 'ignored')), dict(total_cents=20, accepted=2, rejected=0))

    def test_missing_header(self):
        with self.assertRaises(ValueError):
            self.impl.summarize_orders("")

    def test_wrong_header(self):
        with self.assertRaises(ValueError):
            self.impl.summarize_orders("price_cents,order_id,quantity\n10,a,2\n")

    def test_zero_price(self):
        self.assertEqual(self.impl.summarize_orders(HEADER+"free,0,3\n"), dict(total_cents=0, accepted=1, rejected=0))


class IteratorTests(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(list(self.impl.unique_valid_ids([])), [])

    def test_order_and_duplicates(self):
        self.assertEqual(list(self.impl.unique_valid_ids(["b","a","b","c"])), ["b","a","c"])

    def test_invalid_and_trimmed(self):
        self.assertEqual(list(self.impl.unique_valid_ids([None,1,True," "," a ","a","A"])), ["a","A"])

    def test_input_unchanged(self):
        values=[" a ","a"]
        self.assertEqual(list(self.impl.unique_valid_ids(values)), ["a"])
        self.assertEqual(values, [" a ","a"])

    def test_lazy_consumption(self):
        def stream():
            yield "first"
            raise RuntimeError("Do not pre-read the next value")
        iterator=iter(self.impl.unique_valid_ids(stream()))
        self.assertEqual(next(iterator),"first")
        with self.assertRaisesRegex(RuntimeError,"Do not pre-read"):
            next(iterator)


class AsyncTests(unittest.IsolatedAsyncioTestCase):
    async def test_empty(self):
        async def fetch(item):
            self.fail("No items to fetch")
        self.assertEqual(await self.impl.fetch_all([],fetch),[])

    async def test_invalid_limits(self):
        async def fetch(item):
            return item
        for limit in (0,-1,True,1.5,"2",None):
            with self.subTest(limit=limit):
                with self.assertRaises(ValueError):
                    await self.impl.fetch_all([],fetch,limit)

    async def test_concurrency_and_order(self):
        active=peak=0
        seen=[]
        async def fetch(item):
            nonlocal active,peak
            active+=1
            peak=max(peak,active)
            seen.append(item)
            try:
                await asyncio.sleep(0.015 if item%2 else 0.001)
                return item*10
            finally:
                active-=1
        result=await asyncio.wait_for(self.impl.fetch_all([1,2,3,4],fetch,2),1)
        self.assertEqual(result,[10,20,30,40])
        self.assertCountEqual(seen,[1,2,3,4])
        self.assertEqual(peak,2)
        self.assertEqual(active,0)

    async def test_failure_cleanup(self):
        sibling_started=asyncio.Event()
        sibling_closed=asyncio.Event()
        async def fetch(item):
            if item=="fail":
                await sibling_started.wait()
                raise RuntimeError("synthetic failure")
            sibling_started.set()
            try:
                await asyncio.Event().wait()
            finally:
                sibling_closed.set()
        with self.assertRaisesRegex(RuntimeError,"synthetic failure"):
            await asyncio.wait_for(self.impl.fetch_all(["fail","wait"],fetch,2),1)
        self.assertTrue(sibling_closed.is_set())

    async def test_caller_cancel_cleanup(self):
        started=asyncio.Event()
        closed=asyncio.Event()
        async def fetch(item):
            started.set()
            try:
                await asyncio.Event().wait()
            finally:
                closed.set()
        task=asyncio.create_task(self.impl.fetch_all([1],fetch,1))
        try:
            await asyncio.wait_for(started.wait(),1)
        finally:
            task.cancel()
            with self.assertRaises(asyncio.CancelledError):
                await task
        self.assertTrue(closed.is_set())


def run_tests(implementation):
    suite=unittest.TestSuite()
    for cls in (OrdersTests,IteratorTests,AsyncTests):
        cls.impl=implementation
        suite.addTests(unittest.defaultTestLoader.loadTestsFromTestCase(cls))
    result=unittest.TextTestRunner(verbosity=2).run(suite)
    return 0 if result.wasSuccessful() else 1


if __name__=="__main__":
    sys.exit(run_tests(sys.modules[__name__]))
