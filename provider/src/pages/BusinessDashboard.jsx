import React, { useState } from "react";

import BusinessPurchases from "./BusinessPurchases";
import PurchaseList from "./PurchaseList";
import PurchaseDetailsPage from "./PurchaseDetailsPage";
import PurchasePaymentPage from "./PurchasePaymentPage";

import BusinessSales from "./BusinessSales";
import SalesList from "./SalesList";
import SaleDetailsPage from "./SalesDetailsPage";
import SalePayment from "./SalePaymentPage";

import StockPage from "./StockPage";
import BusinessReports from "./BusinessReports";
import BusinessBalances from "./BusinessBalances";

// Finance
import FinancialAccountsPage from "./FinancialAccountsPage";
import FinancialTransactionsPage from "./FinancialTransactionsPage";
import CashBookPage from "./CashBookPage";
import BankBookPage from "./BankBookPage";
import MobileMoneyBookPage from "./MobileMoneyBookPage";
import FinanceSummaryPage from "./FinanceSummaryPage";

import "./BusinessDashboard.css";

const BusinessDashboard = () => {
  const [activeTab, setActiveTab] = useState("purchase");

  // Purchase
  const [selectedPurchaseId, setSelectedPurchaseId] = useState(null);
  const [paymentPurchaseId, setPaymentPurchaseId] = useState(null);

  // Sale
  const [selectedSaleId, setSelectedSaleId] = useState(null);
  const [paymentSaleId, setPaymentSaleId] = useState(null);

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <h2>Business Dashboard</h2>

        <ul>

          {/* ================= PURCHASE ================= */}

          <li
            className={activeTab === "purchase" ? "active" : ""}
            onClick={() => setActiveTab("purchase")}
          >
            New Purchase
          </li>

          <li
            className={activeTab === "purchaseList" ? "active" : ""}
            onClick={() => setActiveTab("purchaseList")}
          >
            Purchase List
          </li>

          {/* ================= SALES ================= */}

          <li
            className={activeTab === "sale" ? "active" : ""}
            onClick={() => setActiveTab("sale")}
          >
            New Sale
          </li>

          <li
            className={activeTab === "saleList" ? "active" : ""}
            onClick={() => setActiveTab("saleList")}
          >
            Sales List
          </li>

          {/* ================= STOCK ================= */}

          <li
            className={activeTab === "stock" ? "active" : ""}
            onClick={() => setActiveTab("stock")}
          >
            Stock
          </li>

          {/* ================= FINANCE ================= */}

          <li
            className={activeTab === "financialAccounts" ? "active" : ""}
            onClick={() => setActiveTab("financialAccounts")}
          >
            Financial Accounts
          </li>

          <li
            className={activeTab === "financialTransactions" ? "active" : ""}
            onClick={() => setActiveTab("financialTransactions")}
          >
            Financial Transactions
          </li>

          <li
            className={activeTab === "cashBook" ? "active" : ""}
            onClick={() => setActiveTab("cashBook")}
          >
            Cash Book
          </li>

          <li
            className={activeTab === "bankBook" ? "active" : ""}
            onClick={() => setActiveTab("bankBook")}
          >
            Bank Book
          </li>

          <li
            className={activeTab === "mobileMoneyBook" ? "active" : ""}
            onClick={() => setActiveTab("mobileMoneyBook")}
          >
            Mobile Money
          </li>

          <li
            className={activeTab === "financeSummary" ? "active" : ""}
            onClick={() => setActiveTab("financeSummary")}
          >
            Finance Summary
          </li>

          {/* ================= REPORTS ================= */}

          <li
            className={activeTab === "reports" ? "active" : ""}
            onClick={() => setActiveTab("reports")}
          >
            Reports
          </li>

          {/* ================= BALANCES ================= */}

          <li
            className={activeTab === "balances" ? "active" : ""}
            onClick={() => setActiveTab("balances")}
          >
            Balances
          </li>

        </ul>
      </aside>

      <main className="main-content">

        {/* ================= PURCHASE ================= */}

        {activeTab === "purchase" && (
          <BusinessPurchases />
        )}

        {activeTab === "purchaseList" && (
          <PurchaseList
            onNewPurchase={() => setActiveTab("purchase")}
            onView={(id) => {
              setSelectedPurchaseId(id);
              setActiveTab("purchaseDetails");
            }}
            onPayment={(id) => {
              setPaymentPurchaseId(id);
              setActiveTab("purchasePayment");
            }}
          />
        )}

        {activeTab === "purchaseDetails" && (
          <PurchaseDetailsPage
            purchaseId={selectedPurchaseId}
            onBack={() => setActiveTab("purchaseList")}
            onAddPayment={(id) => {
              setPaymentPurchaseId(id);
              setActiveTab("purchasePayment");
            }}
          />
        )}

        {activeTab === "purchasePayment" && (
          <PurchasePaymentPage
            purchaseId={paymentPurchaseId}
            onSaved={() => {
              setSelectedPurchaseId(paymentPurchaseId);
              setActiveTab("purchaseDetails");
            }}
            onCancel={() => {
              setSelectedPurchaseId(paymentPurchaseId);
              setActiveTab("purchaseDetails");
            }}
          />
        )}

        {/* ================= SALES ================= */}

        {activeTab === "sale" && (
          <BusinessSales />
        )}

        {activeTab === "saleList" && (
          <SalesList
            onNewSale={() => setActiveTab("sale")}
            onView={(id) => {
              setSelectedSaleId(id);
              setActiveTab("saleDetails");
            }}
            onPayment={(id) => {
              setPaymentSaleId(id);
              setActiveTab("salePayment");
            }}
          />
        )}

        {activeTab === "saleDetails" && (
          <SaleDetailsPage
            saleId={selectedSaleId}
            onBack={() => setActiveTab("saleList")}
            onAddPayment={(id) => {
              setPaymentSaleId(id);
              setActiveTab("salePayment");
            }}
          />
        )}

        {activeTab === "salePayment" && (
          <SalePayment
            saleId={paymentSaleId}
            onSaved={() => {
              setSelectedSaleId(paymentSaleId);
              setActiveTab("saleDetails");
            }}
            onCancel={() => {
              setSelectedSaleId(paymentSaleId);
              setActiveTab("saleDetails");
            }}
          />
        )}

        {/* ================= STOCK ================= */}

        {activeTab === "stock" && (
          <StockPage />
        )}

        {/* ================= FINANCE ================= */}

        {activeTab === "financialAccounts" && (
          <FinancialAccountsPage />
        )}

        {activeTab === "financialTransactions" && (
          <FinancialTransactionsPage />
        )}

        {activeTab === "cashBook" && (
          <CashBookPage />
        )}

        {activeTab === "bankBook" && (
          <BankBookPage />
        )}

        {activeTab === "mobileMoneyBook" && (
          <MobileMoneyBookPage />
        )}

       {activeTab === "financeSummary" && (
          <FinanceSummaryPage />
        )} 

        {/* ================= REPORTS ================= */}

        {activeTab === "reports" && (
          <BusinessReports />
        )}

        {/* ================= BALANCES ================= */}

        {activeTab === "balances" && (
          <BusinessBalances />
        )}

      </main>
    </div>
  );
};

export default BusinessDashboard;