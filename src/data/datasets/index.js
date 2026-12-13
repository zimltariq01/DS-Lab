// Built-in illustrative datasets. Each file is plain data so it can be swapped
// for real figures later: keep the same keys, replace `rows`.
import houses from './houses.js';
import study from './study.js';
import petrol from './petrol.js';
import cricket from './cricket.js';
import aqi from './aqi.js';
import grades from './grades.js';
import rents from './rents.js';
import subjects from './subjects.js';
import houseFeatures from './houseFeatures.js';
import days from './days.js';
import sms from './sms.js';
import incomes from './incomes.js';

export const DATASETS = [houses, study, petrol, cricket, aqi, grades, rents, subjects, houseFeatures];
export const getDataset = (id) => DATASETS.find((d) => d.id === id);
export { houses, study, petrol, cricket, aqi, grades, rents, subjects, houseFeatures, days, sms, incomes };

// Rows -> plot points { id, x, y } using the dataset's x and y keys.
export function toPoints(ds, xKey = ds.x.key, yKey = ds.y.key) {
  return ds.rows.map((r, i) => ({ id: i, x: r[xKey], y: r[yKey], c: ds.classKey ? r[ds.classKey] : undefined }));
}
