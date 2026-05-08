const express = require("express");
const router = express.Router();

const Invoice = require("../models/Invoice");
const Production = require("../models/Production");

// 📊 GET FINANCE / PROFIT DATA
router.get("/", async (req, res) => {
  try {

    // 🔥 FETCH DATA
    const invoices = await Invoice.find().sort({ date: -1 });

    const productions = await Production.find().sort({ date: -1 });

    // 💰 TOTAL INCOME
    const income = invoices.reduce((sum, inv) => {
      return sum + Number(inv.total || 0);
    }, 0);

    // 💸 TOTAL EXPENSE
    const expense = productions.reduce((sum, p) => {

      // 🔥 support both cost & totalCost
      return sum + Number(
        p.cost || p.totalCost || 0
      );

    }, 0);

    // 📈 TOTAL PROFIT
    const profit = income - expense;

    // ✅ RESPONSE
    res.json({

      income,
      expense,
      profit,

      totalInvoices: invoices.length,

      totalProductions: productions.length,

      // 🔥 EXTRA DATA FOR TABLE UI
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