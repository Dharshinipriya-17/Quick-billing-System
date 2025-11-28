package com.billingapp.controller;

import com.billingapp.dto.DashboardStats;
import com.billingapp.repository.InvoiceRepository;
import com.billingapp.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*")
public class DashboardController {

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private ProductRepository productRepository;

    @GetMapping("/stats")
    public DashboardStats getStats() {
        // In a real app, use custom SQL queries for "Today's" data.
        // For now, we return global totals for simplicity.

        Double totalSales = invoiceRepository.findAll().stream()
                .mapToDouble(i -> i.getGrandTotal())
                .sum();

        Long invoiceCount = invoiceRepository.count();

        Long lowStockCount = productRepository.findAll().stream()
                .filter(p -> p.getStockQuantity() < 10)
                .count();

        return new DashboardStats(totalSales, invoiceCount, lowStockCount);
    }

    @GetMapping("/sales-chart")
    public java.util.List<java.util.Map<String, Object>> getSalesChartData() {
        java.util.List<Object[]> data = invoiceRepository.findLast7DaysSales();
        java.util.Map<String, Double> salesMap = new java.util.HashMap<>();

        // Populate map with fetched data
        for (Object[] row : data) {
            salesMap.put(row[0].toString(), ((Number) row[1]).doubleValue());
        }

        java.util.List<java.util.Map<String, Object>> result = new java.util.ArrayList<>();
        java.time.LocalDate today = java.time.LocalDate.now();

        // Generate last 7 days (including today)
        for (int i = 6; i >= 0; i--) {
            java.time.LocalDate date = today.minusDays(i);
            String dateStr = date.toString();

            java.util.Map<String, Object> map = new java.util.HashMap<>();
            map.put("date", dateStr);
            map.put("total", salesMap.getOrDefault(dateStr, 0.0));
            result.add(map);
        }
        return result;
    }

    @GetMapping("/category-sales")
    public java.util.List<java.util.Map<String, Object>> getCategorySales() {
        java.util.List<Object[]> data = invoiceRepository.findSalesByCategory();
        java.util.List<java.util.Map<String, Object>> result = new java.util.ArrayList<>();
        for (Object[] row : data) {
            java.util.Map<String, Object> map = new java.util.HashMap<>();
            map.put("category", row[0] != null ? row[0] : "Uncategorized");
            map.put("total", row[1]);
            result.add(map);
        }
        return result;
    }

    @GetMapping("/reports-stats")
    public java.util.Map<String, Object> getReportsStats() {
        Double totalTax = invoiceRepository.getTotalTaxCollected();
        Double totalProfit = invoiceRepository.getTotalProfit();

        java.util.Map<String, Object> map = new java.util.HashMap<>();
        map.put("totalTax", totalTax != null ? totalTax : 0.0);
        map.put("totalProfit", totalProfit != null ? totalProfit : 0.0);
        return map;
    }
}
