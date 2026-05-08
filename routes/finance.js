const express = require("express");
const router = express.Router();

const Invoice = require("../models/Invoice");
const Production = require("../models/Production");

// 📊 FINANCE API (WITH FILTER SUPPORT)
router.get("/", async (req, res) => {

  try {

    const { filter, date } = req.query;

    let start, end;

    const refDate = date ? new Date(date) : new Date();

    // 📅 DAY FILTER LOGIC
    if (filter === "day") {

      start = new Date(refDate);
      start.setHours(0, 0, 0, 0);

      end = new Date(refDate);
      end.setHours(23, 59, 59, 999);
    }

    // 📅 MONTH FILTER LOGIC
    else if (filter === "month") {

      const year = refDate.getFullYear();
      const month = refDate.getMonth();

      start = new Date(year, month, 1);
      end = new Date(year, month + 1, 0, 23, 59, 59, 999);
    }

    // 📦 FETCH INVOICES (FILTER APPLIED)
    const invoices = await Invoice.find({
      date: { $gte: start, $lte: end }
    }).sort({ date: -1 });

    // 🏭 FETCH PRODUCTIONS (FILTER APPLIED)
    const productions = await Production.find({
      date: { $gte: start, $lte: end }
    }).sort({ date: -1 });

    console.log("INVOICES COUNT:", invoices.length);
    console.log("PRODUCTIONS COUNT:", productions.length);

    // 💰 INCOME
    const income = invoices.reduce((sum, inv) => {
      return sum + Number(inv.total || 0);
    }, 0);

    // 💸 EXPENSE
    const expense = productions.reduce((sum, p) => {
      return sum + Number(p.cost || p.totalCost || 0);
    }, 0);

    // 📈 PROFIT
    const profit = income - expense;

    console.log("INCOME:", income);
    console.log("EXPENSE:", expense);
    console.log("PROFIT:", profit);

    // ✅ RESPONSE
    res.json({
      income,
      expense,
      profit,

      totalInvoices: invoices.length,
      totalProductions: productions.length,

      invoices,
      productions
    });

  } catch (err) {

    console.log("FINANCE ERROR:", err);

    res.status(500).json({
      message: "Server Error"
    });

  }

});

module.exports = router;