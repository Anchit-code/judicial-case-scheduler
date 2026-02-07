import express from "express";
import bodyParser from "body-parser";
import cors from "cors";

const app = express();
app.use(cors());
app.use(bodyParser.json());

/* ---------------- STATE ---------------- */

let shortQueue = [];
let longQueue = [];

let avgShort = 20;
let avgLong = 120;
let timeCredit = 0;
let currentTime = 0;

/* ---------------- HELPERS ---------------- */

const rollingAvg = (oldVal, actual) =>
  0.7 * oldVal + 0.3 * actual;

const createCase = (name, caseNo, type) => ({
  name,
  caseNo,
  type,
  eta: null,
  etaRange: null,
  committed: false
});

/* ---------------- ETA ENGINE ---------------- */

function recalcETAs() {
  let timeline = currentTime - timeCredit;
  let sqCount = 0;
  let sqIndex = 0;
  const tempSQ = [...shortQueue];

  for (let i = 0; i < longQueue.length; i++) {
    const L = longQueue[i];

    if (!L.committed) {
      if (sqCount === 2) {
        L.eta = timeline + avgLong;
        L.etaRange = null;
        L.committed = true;
      } else {
        const buffer = sqCount === 1 ? 20 : 40;
        L.etaRange = {
          min: timeline + avgLong,
          max: timeline + avgLong + buffer
        };
        L.eta = null;
      }
    }

    timeline += avgLong;
    sqCount = 0;

    while (sqCount < 2 && sqIndex < tempSQ.length) {
      const S = tempSQ[sqIndex++];
      if (!S.committed) {
        S.eta = timeline + avgShort;
        S.committed = true;
      }
      timeline += avgShort;
      sqCount++;
    }
  }
}

/* ---------------- ROUTES ---------------- */

app.post("/add-case", (req, res) => {
  const { name, caseNo, type } = req.body;
  const c = createCase(name, caseNo, type);

  type === "short" ? shortQueue.push(c) : longQueue.push(c);
  recalcETAs();
  res.json(c);
});

app.post("/complete", (req, res) => {
  const { type, actualTime } = req.body;

  if (type === "short") {
    timeCredit += avgShort - actualTime;
    avgShort = rollingAvg(avgShort, actualTime);
  } else {
    timeCredit += avgLong - actualTime;
    avgLong = rollingAvg(avgLong, actualTime);
  }

  timeCredit = Math.max(0, timeCredit);
  currentTime += actualTime;
  recalcETAs();

  res.json({ avgShort, avgLong, timeCredit });
});

app.listen(3000, () =>
  console.log("Backend running on http://localhost:3000")
);
