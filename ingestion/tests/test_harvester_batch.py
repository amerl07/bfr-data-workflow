import unittest
from contextlib import redirect_stdout
from io import StringIO

from ingestion.harvester.main import batch_folder_from_json


class BatchFolderFromJsonTest(unittest.TestCase):
    def check(self, raw):
        with redirect_stdout(StringIO()):
            return batch_folder_from_json("DY_RW_Gap10mm_AOA_20261201", raw)

    def test_valid(self):
        self.assertEqual(self.check('{"batch_folder": "DY_RW_Gap_AOA_20261201"}'), "DY_RW_Gap_AOA_20261201")

    def test_bad_inputs_fall_back_to_loose(self):
        for raw in ["not json", "{}", '{"batch_folder": 5}', "[]",
                    '{"batch_folder": "has space_RW_Gap_AOA_20261201"}',
                    '{"batch_folder": "post_RW_Gap_AOA_20261201"}']:
            with self.subTest(raw=raw):
                self.assertEqual(self.check(raw), "")


if __name__ == "__main__":
    unittest.main()
