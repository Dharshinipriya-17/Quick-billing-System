package com.billingapp.service;

import com.billingapp.entity.Company;
import com.billingapp.repository.CompanyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CompanyService {

    @Autowired
    private CompanyRepository companyRepository;

    public Company getCompany() {
        List<Company> companies = companyRepository.findAll();
        if (companies.isEmpty()) {
            return new Company(); // Return empty object if not set
        }
        return companies.get(0);
    }

    public Company saveCompany(Company company) {
        List<Company> companies = companyRepository.findAll();
        if (!companies.isEmpty()) {
            company.setId(companies.get(0).getId()); // Always update the first record
        }
        return companyRepository.save(company);
    }
}
