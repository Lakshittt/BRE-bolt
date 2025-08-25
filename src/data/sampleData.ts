import { BREData } from '../types/bre';

export const sampleBREData: BREData = {
  rules: [
    {
      id: "rule_001",
      name: "generate_kfs",
      active: true,
      description: "Generates KFS (Key Fact Statement) for eligible loan applications",
      lastModified: "2025-01-15T10:30:00Z",
      priority: 1,
      expression: {
        operator: "AND",
        operands: [
          "KFS_AVAILABLE == False",
          {
            name: "status_check",
            active: true,
            expression: {
              operator: "OR",
              operands: [
                {
                  name: "check_lender_approved",
                  active: true,
                  expression: {
                    operator: "AND",
                    operands: [
                      "STATUS == 'LENDER_APPROVED'",
                      "PRODUCT_CODE not in ['TERM_LOAN::TL_PHONEPE_EDI', 'TERM_LOAN::TL_MOBIKWIK_EDI','TERM_LOAN::TL_PHONEPE_EDI::TOP_UP']"
                    ]
                  }
                },
                {
                  name: "check_consent_given",
                  active: true,
                  expression: {
                    operator: "AND",
                    operands: [
                      "STATUS == 'CUST_CONSENT_GIVEN'",
                      {
                        name: "product_related_checks",
                        active: true,
                        expression: {
                          operator: "OR",
                          operands: [
                            "PRODUCT_CODE in ['TERM_LOAN::TL_PHONEPE_EDI','TERM_LOAN::TL_PHONEPE_EDI::TOP_UP']",
                            "PRODUCT_CODE in ['TERM_LOAN::TL_MOBIKWIK_EDI'] and CURRENT_ADDRESS_PROOF_UPLOADED_AFTER_OPP_CREATION == True"
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          },
          "PRODUCT_CODE not in ['TERM_LOAN::TL_RAPIPAY_CICO_EDI','TERM_LOAN::TL_RAPIPAY_QR_EDI', 'RLOC::PAYNEARBY', 'TERM_LOAN::TL_BHARATPE_EDI','TERM_LOAN::TL_KHATA_BOOK_EDI', 'CREDIT_LINE::CL_FUNDLY']"
        ]
      },
      action: {
        name: "GENERATE_KFS",
        method: "POST",
        url: "/hagen/generate-kfs",
        body: {
          opportunityId: "REQUEST_ID"
        }
      }
    },
    {
      id: "rule_002",
      name: "credit_score_validation",
      active: true,
      description: "Validates customer credit score and bureau data for loan approval",
      lastModified: "2025-01-14T14:22:00Z",
      priority: 2,
      expression: {
        operator: "AND",
        operands: [
          "CREDIT_SCORE >= 650",
          {
            name: "bureau_score_check",
            active: true,
            expression: {
              operator: "OR",
              operands: [
                "BUREAU_SCORE >= 700",
                {
                  name: "compensating_factors",
                  active: true,
                  expression: {
                    operator: "AND",
                    operands: [
                      "BUREAU_SCORE >= 600",
                      "MONTHLY_INCOME >= 50000",
                      "EXISTING_LOAN_COUNT <= 2"
                    ]
                  }
                }
              ]
            }
          },
          "CIBIL_ENQUIRIES_LAST_3_MONTHS <= 3"
        ]
      },
      action: {
        name: "APPROVE_CREDIT_CHECK",
        method: "POST",
        url: "/validation/credit-approval",
        body: {
          creditScore: "CREDIT_SCORE",
          bureauScore: "BUREAU_SCORE"
        }
      }
    },
    {
      id: "rule_003",
      name: "document_verification_rule",
      active: true,
      description: "Verifies required documents based on employment type",
      lastModified: "2025-01-13T09:15:00Z",
      priority: 3,
      expression: {
        operator: "AND",
        operands: [
          "PAN_VERIFICATION_STATUS == 'VERIFIED'",
          "AADHAAR_VERIFICATION_STATUS == 'VERIFIED'",
          {
            name: "income_document_check",
            active: true,
            expression: {
              operator: "OR",
              operands: [
                {
                  name: "salaried_documents",
                  active: true,
                  expression: {
                    operator: "AND",
                    operands: [
                      "EMPLOYMENT_TYPE == 'SALARIED'",
                      "BANK_STATEMENT_MONTHS >= 6"
                    ]
                  }
                },
                {
                  name: "self_employed_documents",
                  active: true,
                  expression: {
                    operator: "AND",
                    operands: [
                      "EMPLOYMENT_TYPE == 'SELF_EMPLOYED'",
                      "ITR_FILING_STATUS == 'FILED'",
                      "BUSINESS_VINTAGE_YEARS >= 2"
                    ]
                  }
                }
              ]
            }
          }
        ]
      },
      action: {
        name: "COMPLETE_DOCUMENTATION",
        method: "PUT",
        url: "/verification/documents",
        body: {
          panStatus: "PAN_VERIFICATION_STATUS",
          aadhaarStatus: "AADHAAR_VERIFICATION_STATUS"
        }
      }
    },
    {
      id: "rule_004",
      name: "loan_eligibility_check",
      active: true,
      description: "Comprehensive loan eligibility validation including age, income, and loan parameters",
      lastModified: "2025-01-12T16:45:00Z",
      priority: 4,
      expression: {
        operator: "AND",
        operands: [
          {
            name: "basic_eligibility",
            active: true,
            expression: {
              operator: "AND",
              operands: [
                "CUSTOMER_AGE >= 21",
                "CUSTOMER_AGE <= 65",
                "MONTHLY_INCOME >= 25000"
              ]
            }
          },
          {
            name: "loan_amount_validation",
            active: true,
            expression: {
              operator: "AND",
              operands: [
                "LOAN_AMOUNT >= 50000",
                "LOAN_AMOUNT <= 5000000",
                "LTV_RATIO <= 80"
              ]
            }
          },
          "TENURE_MONTHS >= 12 and TENURE_MONTHS <= 84"
        ]
      },
      action: {
        name: "CALCULATE_ELIGIBILITY",
        method: "POST",
        url: "/loan/eligibility",
        body: {
          loanAmount: "LOAN_AMOUNT",
          tenure: "TENURE_MONTHS",
          monthlyIncome: "MONTHLY_INCOME"
        }
      }
    },
    {
      id: "rule_005",
      name: "risk_assessment_rule",
      active: false,
      description: "Assesses customer risk profile based on account history and financial metrics",
      lastModified: "2025-01-11T11:20:00Z",
      priority: 5,
      expression: {
        operator: "OR",
        operands: [
          {
            name: "low_risk_profile",
            active: true,
            expression: {
              operator: "AND",
              operands: [
                "RISK_CATEGORY == 'LOW'",
                "ACCOUNT_VINTAGE_MONTHS >= 24",
                "AVERAGE_MONTHLY_BALANCE >= 100000"
              ]
            }
          },
          {
            name: "medium_risk_with_safeguards",
            active: true,
            expression: {
              operator: "AND",
              operands: [
                "RISK_CATEGORY == 'MEDIUM'",
                "EXISTING_LOAN_COUNT <= 1",
                {
                  name: "additional_checks",
                  active: true,
                  expression: {
                    operator: "OR",
                    operands: [
                      "EMPLOYMENT_TYPE == 'GOVERNMENT'",
                      "MONTHLY_INCOME >= 100000"
                    ]
                  }
                }
              ]
            }
          }
        ]
      },
      action: {
        name: "ASSESS_RISK",
        method: "POST",
        url: "/risk/assessment",
        body: {
          riskCategory: "RISK_CATEGORY",
          accountVintage: "ACCOUNT_VINTAGE_MONTHS"
        }
      }
    }
  ],
  metadata: {
    version: "3.0.0",
    lastUpdated: "2025-01-15T12:00:00Z",
    totalRules: 5
  }
};