package com.billingapp.dto;

public class DashboardStats {
    private Double totalSales;
    private Long invoiceCount;
    private Long lowStockCount;

    public DashboardStats(Double totalSales, Long invoiceCount, Long lowStockCount) {
        this.totalSales = totalSales;
        this.invoiceCount = invoiceCount;
        this.lowStockCount = lowStockCount;
    }

    // Getters
    public Double getTotalSales() {
        return totalSales;
    }

    public Long getInvoiceCount() {
        return invoiceCount;
    }

    public Long getLowStockCount() {
        return lowStockCount;
    }
}
