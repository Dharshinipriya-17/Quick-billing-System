package com.billingapp.service;

import com.billingapp.dto.InvoiceRequest;
import com.billingapp.entity.Invoice;
import com.billingapp.entity.InvoiceItem;
import com.billingapp.entity.Product;
import com.billingapp.repository.InvoiceRepository;
import com.billingapp.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class InvoiceService {

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private com.billingapp.repository.CustomerRepository customerRepository;

    @Autowired
    private CompanyService companyService;

    @Transactional
    public Invoice createInvoice(InvoiceRequest request) {
        // Auto-save Customer if not exists
        if (request.getCustomerPhone() != null && !request.getCustomerPhone().isEmpty()) {
            com.billingapp.entity.Customer existingCustomer = customerRepository
                    .findByPhone(request.getCustomerPhone());
            if (existingCustomer == null) {
                com.billingapp.entity.Customer newCustomer = new com.billingapp.entity.Customer();
                newCustomer.setName(request.getCustomerName());
                newCustomer.setPhone(request.getCustomerPhone());
                customerRepository.save(newCustomer);
            }
        }

        // Generate Invoice Number from Settings
        com.billingapp.entity.Company company = companyService.getCompany();
        String invoiceNumber = company.getInvoicePrefix() + company.getNextInvoiceNumber();

        // Increment and Save Next Invoice Number
        company.setNextInvoiceNumber(company.getNextInvoiceNumber() + 1);
        companyService.saveCompany(company);

        Invoice invoice = new Invoice();
        invoice.setCustomerName(request.getCustomerName());
        invoice.setCustomerPhone(request.getCustomerPhone());
        invoice.setDateTime(LocalDateTime.now());
        invoice.setInvoiceNumber(invoiceNumber);

        List<InvoiceItem> invoiceItems = new ArrayList<>();
        double subTotal = 0.0;
        double totalTax = 0.0;

        for (InvoiceRequest.InvoiceItemRequest itemRequest : request.getItems()) {
            Product product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found: " + itemRequest.getProductId()));

            if (product.getStockQuantity() < itemRequest.getQuantity()) {
                throw new RuntimeException("Insufficient stock for product: " + product.getName());
            }

            // Deduct Stock
            product.setStockQuantity(product.getStockQuantity() - itemRequest.getQuantity());
            productRepository.save(product);

            // Create Invoice Item
            InvoiceItem item = new InvoiceItem();
            item.setProduct(product);
            item.setQuantity(itemRequest.getQuantity());
            item.setUnitPrice(product.getSellingPrice());
            item.setTotalPrice(product.getSellingPrice() * itemRequest.getQuantity());
            item.setInvoice(invoice); // Link back to invoice

            invoiceItems.add(item);

            // Calculate Totals
            subTotal += item.getTotalPrice();
            // Simple tax calculation (e.g., if tax is included or extra, here assuming
            // extra based on product tax rate)
            if (product.getTaxRate() != null) {
                totalTax += (item.getTotalPrice() * product.getTaxRate() / 100);
            }
        }

        invoice.setItems(invoiceItems);
        invoice.setSubTotal(subTotal);
        invoice.setTaxAmount(totalTax);
        invoice.setGrandTotal(subTotal + totalTax);

        return invoiceRepository.save(invoice);
    }

    public List<Invoice> getAllInvoices() {
        return invoiceRepository.findAll();
    }

    public Invoice getInvoiceById(Long id) {
        return invoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));
    }
}
