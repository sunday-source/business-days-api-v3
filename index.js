import express from "express";
import cors from "cors";

const app = express();

// Allow Simplr to access your API
app.use(cors({ origin: "*" })); // for testing, "*" allows all origins
app.use(express.json());

// Helper: parse US-style or ISO dates
function parseDate(input) {
  // Try ISO format first
  let date = new Date(input);
  if (!isNaN(date)) return date;

  // Try M-D-YYYY format
  const parts = input.split("-");
  if (parts.length === 3) {
    const [month, day, year] = parts.map(Number);
    date = new Date(year, month - 1, day);
    if (!isNaN(date)) return date;
  }
  return null;
}

// Calculate business days (Mon-Fri)
function calculateBusinessDays(startDate, endDate) {
  let count = 0;
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const day = d.getDay();
    if (day !== 0 && day !== 6) count++; // skip Sunday(0) and Saturday(6)
  }
  return count;
}

// Root route for testing
app.get("/", (req, res) => {
  res.send(
    "Date Calculator API is running. Use /api?start=MM-DD-YYYY&end=MM-DD-YYYY"
  );
});

// API route
app.get("/api", (req, res) => {
  const { start, end } = req.query;

  if (!start || !end) {
    return res.status(400).json({
      state: {
        dynamicApiState: {
          DateCalculator: { error: "Missing start or end date" },
        },
      },
    });
  }

  const startDate = parseDate(start);
  const endDate = parseDate(end);

  if (!startDate || !endDate) {
    return res.status(400).json({
      state: {
        dynamicApiState: {
          DateCalculator: { error: "Invalid date format" },
        },
      },
    });
  }

  const businessDays = calculateBusinessDays(startDate, endDate);
  const regularDays = businessDays; // adjust for holidays if needed

  // Return JSON in the exact structure Simplr expects
  res.setHeader("Content-Type", "application/json");
  res.status(200).json({
    state: {
      dynamicApiState: {
        DateCalculator: {
          start,
          end,
          regularDays,
          businessDays,
        },
      },
    },
  });
});

// Export for Vercel
export default app;
