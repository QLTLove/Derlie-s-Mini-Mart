document.addEventListener("DOMContentLoaded", () => {
  const expenses = JSON.parse(localStorage.getItem("expenses")) || [];
  const sales = JSON.parse(localStorage.getItem("sales")) || [];

  const monthlySales = {};

  sales.forEach(sale => {
    const month = new Date(sale.date).toISOString().slice(0, 7);
    if (!monthlySales[month]) monthlySales[month] = 0;

    if (sale.type === "cash") {
      monthlySales[month] += sale.total;
    } else if (sale.type === "credit") {
      const payments = sale.payments || [];
      const totalPaid = payments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
      monthlySales[month] += totalPaid;
    }
  });

  const monthlyExpenses = {};
  expenses.forEach(exp => {
    const month = new Date(exp.date).toISOString().slice(0, 7);
    if (!monthlyExpenses[month]) monthlyExpenses[month] = 0;
    monthlyExpenses[month] += parseFloat(exp.amount);
  });

  const months = Array.from(new Set([...Object.keys(monthlySales), ...Object.keys(monthlyExpenses)])).sort();
  const tableBody = document.querySelector("#monthlyEarningsTable tbody");

  let cumulativeNet = 0;
  months.forEach(month => {
    const salesTotal = monthlySales[month] || 0;
    const expenseTotal = monthlyExpenses[month] || 0;
    const net = salesTotal - expenseTotal;
    cumulativeNet += net;

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${month}</td>
      <td>₱${salesTotal.toFixed(2)}</td>
      <td>₱${expenseTotal.toFixed(2)}</td>
      <td>₱${net.toFixed(2)}</td>
      <td>₱${cumulativeNet.toFixed(2)}</td>
    `;
    tableBody.appendChild(row);
  });

  // ✅ Expense Form Logic
  const form = document.getElementById("expenseForm");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const desc = document.getElementById("expenseDesc").value;
    const amount = parseFloat(document.getElementById("expenseAmount").value);
    const date = document.getElementById("expenseDate").value;

    if (!desc || !amount || !date) return;

    expenses.push({ description: desc, amount, date });
    localStorage.setItem("expenses", JSON.stringify(expenses));
    location.reload();
  });

  // ✅ Display All Expenses
  const expenseTableBody = document.querySelector("#expensesTable tbody");
  let totalExpenses = 0;

  expenses.forEach((exp, index) => {
    totalExpenses += parseFloat(exp.amount);
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${exp.date}</td>
      <td>${exp.description}</td>
      <td>₱${parseFloat(exp.amount).toFixed(2)}</td>
      <td><button onclick="deleteExpense(${index})">🗑️ Delete</button></td>
    `;
    expenseTableBody.appendChild(row);
  });

  document.getElementById("totalExpenses").textContent = totalExpenses.toFixed(2);

  window.deleteExpense = function (index) {
    expenses.splice(index, 1);
    localStorage.setItem("expenses", JSON.stringify(expenses));
    location.reload();
  };

  // ✅ Unpaid Credit Sales Table
  const unpaidTableBody = document.querySelector("#unpaidCreditsTable tbody");

  sales
    .filter(s => s.type === "credit")
    .forEach(s => {
      const payments = s.payments || [];
      const totalPaid = payments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
      const balance = s.total - totalPaid;

      if (balance > 0) {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${s.date}</td>
          <td>${s.customer || 'N/A'}</td>
          <td>₱${s.total.toFixed(2)}</td>
          <td>₱${totalPaid.toFixed(2)}</td>
          <td>₱${balance.toFixed(2)}</td>
        `;
        unpaidTableBody.appendChild(row);
      }
    });
});
