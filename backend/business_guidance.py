"""
Business Guidance Engine - Generates personalized business recommendations based on user skills
"""

def get_cooking_business_guidance(profile):
    """Generates detailed guidance for cooking-based business"""
    capital = profile.get('capital', 10000)
    location = profile.get('locationType', 'semi-urban')
    age = profile.get('age', 30)
    risk_tolerance = profile.get('riskTolerance', 'medium')
    
    return {
        'skill': 'Cooking',
        'businessModel': 'Home-Based Food Business' if capital < 20000 else 'Small Catering Setup',
        'incomeEstimate': {
            'daily': '₹300-500' if capital < 20000 else '₹600-1000',
            'monthly': '₹9,000-15,000' if capital < 20000 else '₹18,000-30,000',
            'quarterly': '₹27,000-45,000' if capital < 20000 else '₹54,000-90,000'
        },
        'monthlyExpenses': {
            'ingredients': '₹3000-5000',
            'packaging': '₹500-800',
            'transport': '₹300-500',
            'utilities': '₹200-300',
            'miscellaneous': '₹200-300',
            'total': '₹4,200-6,900'
        },
        'expectedProfit': {
            'monthly': '₹4,800-10,800',
            'profitMargin': '50-65%'
        },
        'businessModels': [
            {
                'name': 'Homemade Meals Delivery',
                'setup': '₹5,000-10,000',
                'dailyOrders': '5-10 orders',
                'pricePerMeal': '₹100-150'
            },
            {
                'name': 'Catering for Small Events',
                'setup': '₹10,000-20,000',
                'monthlyOrders': '4-8 events',
                'pricePerPerson': '₹200-400'
            },
            {
                'name': 'Snacks & Baked Goods',
                'setup': '₹5,000-8,000',
                'dailyProduction': '50-100 units',
                'pricePerUnit': '₹20-50'
            }
        ],
        'roadmap': {
            'stage1_preparation': {
                'title': 'Preparation (Week 1-2)',
                'tasks': [
                    'Decide menu type: Veg meals, Non-veg, Snacks, Bakery items',
                    'Check kitchen equipment: Stove, utensils, mixing bowls, containers',
                    'Estimate ingredient cost for first batch',
                    'Learn basic food safety and hygiene',
                    'Get health certificate if required in your area'
                ]
            },
            'stage2_setup': {
                'title': 'Setup (Week 2-3)',
                'tasks': [
                    'Create attractive pricing list',
                    'Design simple packaging/labels',
                    'Open WhatsApp Business account',
                    'Take food safety registration if required',
                    'Create simple menu card design'
                ]
            },
            'stage3_launch': {
                'title': 'Start Selling (Week 3-4)',
                'tasks': [
                    'Take trial orders from friends/family',
                    'Promote in local WhatsApp groups and Facebook groups',
                    'Offer bundle/combo deals to attract customers',
                    'Collect honest feedback on taste and quality',
                    'Take photos of your food for marketing'
                ]
            },
            'stage4_growth': {
                'title': 'Growth & Scaling (Month 2-3)',
                'tasks': [
                    'Increase daily production gradually',
                    'Partner with offices for lunch delivery',
                    'Register on food delivery apps (Zomato, Swiggy)',
                    'Hire part-time helper if orders increase',
                    'Create Instagram/Facebook page with food photos'
                ]
            }
        },
        'dailyWorkflow': {
            'morning': [
                '6:00 AM - Purchase fresh ingredients from market',
                '7:00 AM - Start food preparation',
                '10:00 AM - Finish cooking and packaging',
                '11:00 AM - Quality check of items'
            ],
            'afternoon': [
                '12:00 PM - Take customer orders',
                '1:00 PM - Prepare delivery/pickup',
                '2:00 PM - Deliver orders and collect payments',
                '4:00 PM - Update accounting/sales record'
            ],
            'evening': [
                '5:00 PM - Plan next day menu based on feedback',
                '6:00 PM - Market your food online (social media, groups)',
                '7:00 PM - Respond to customer inquiries',
                '8:00 PM - Calculate daily profit and expenses'
            ]
        },
        'commonProblems': [
            {
                'problem': 'No customers initially',
                'solution': 'Offer free tasting samples to 10-15 people. Word-of-mouth spreads fast with good food.',
                'tip': 'Focus on 2-3 signature dishes first'
            },
            {
                'problem': 'Low profit despite good sales',
                'solution': 'Reduce food waste, buy ingredients wholesale/in bulk, standardize portions',
                'tip': 'Track every ₹1 spent and earned'
            },
            {
                'problem': 'Too much competition',
                'solution': 'Offer unique dishes (regional, diet-specific, fusion), better packaging, faster delivery',
                'tip': 'Focus on quality and uniqueness, not just price'
            },
            {
                'problem': 'Hygiene/Food safety concerns',
                'solution': 'Maintain clean kitchen, get health certificate, use clean utensils and packaging',
                'tip': 'Customer trust = long-term business'
            },
            {
                'problem': 'Managing multiple orders at once',
                'solution': 'Limit orders per day initially, use timed slots, hire part-time help',
                'tip': 'Quality > Quantity always'
            }
        ],
        'registration': {
            'required': [
                {
                    'document': 'Food Safety License (FSSAI)',
                    'priority': 'HIGH',
                    'cost': '₹100-500',
                    'time': '1-2 weeks',
                    'details': 'Basic food safety registration for home-based business'
                },
                {
                    'document': 'Bank Account (Business)',
                    'priority': 'HIGH',
                    'cost': 'Free',
                    'time': '1 day',
                    'details': 'Easier to track income/expenses'
                }
            ],
            'optional': [
                {
                    'document': 'GST Registration',
                    'priority': 'MEDIUM',
                    'cost': 'Free',
                    'when': 'When monthly income > ₹20,000'
                },
                {
                    'document': 'Local Business License',
                    'priority': 'LOW',
                    'cost': '₹100-500',
                    'when': 'If expanding to shop'
                }
            ]
        },
        'skillsToImprove': [
            {
                'skill': 'Food Presentation',
                'importance': 'HIGH',
                'resources': 'YouTube videos on food plating, Instagram food accounts'
            },
            {
                'skill': 'Cost Control & Accounting',
                'importance': 'HIGH',
                'resources': 'Simple Excel sheet tracking, YouTube accounting basics'
            },
            {
                'skill': 'Digital Marketing (Instagram, Facebook)',
                'importance': 'MEDIUM',
                'resources': 'Free courses on Coursera, YouTube marketing channels'
            },
            {
                'skill': 'Food Safety & Hygiene Certification',
                'importance': 'MEDIUM',
                'resources': 'FSSAI online courses, local health department'
            },
            {
                'skill': 'Customer Service & Handling Complaints',
                'importance': 'MEDIUM',
                'resources': 'Experience-based, feedback handling techniques'
            }
        ],
        'targetCustomers': {
            'primary': 'Office workers (lunch delivery), Busy families, Event planners',
            'secondary': 'Students, Elderly people, Fitness enthusiasts',
            'specific': {
                'semi_urban': 'Local residents, Small offices, Schools',
                'rural': 'Villagers needing catering, Local events (weddings)',
                'urban': 'Offices, Apartment communities, Food delivery apps'
            }
        },
        'expansionPlan': {
            'month1_3': {
                'focus': 'Establish brand and customer base',
                'actions': 'Build 20-30 regular customers, Get 10+ reviews',
                'income': '₹15,000-30,000'
            },
            'month4_6': {
                'focus': 'Scale production and reach',
                'actions': 'Hire helper, Expand menu, Join delivery apps',
                'income': '₹45,000-60,000'
            },
            'month7_12': {
                'focus': 'Business formalization',
                'actions': 'Get GST registration, Small shop setup, Team expansion',
                'income': '₹80,000-1,20,000'
            }
        },
        'beforeTakingLoan': {
            'checklist': [
                '✓ Have stable 2-month sales record',
                '✓ Maintain detailed expense tracking',
                '✓ Prove consistent daily demand',
                '✓ Have business name and basic registration',
                '✓ Show bank statements with regular deposits',
                '✓ Get customer testimonials/reviews',
                '✓ Prepare business plan document'
            ]
        }
    }


def get_tailoring_business_guidance(profile):
    """Generates detailed guidance for tailoring/stitching business"""
    capital = profile.get('capital', 10000)
    
    return {
        'skill': 'Tailoring',
        'businessModel': 'Home-Based Tailoring' if capital < 15000 else 'Small Boutique',
        'incomeEstimate': {
            'daily': '₹400-600',
            'monthly': '₹12,000-18,000',
        },
        'monthlyExpenses': {
            'machine_maintenance': '₹200-300',
            'thread_needles': '₹300-500',
            'electricity': '₹200-300',
            'rent': '₹0' if capital < 15000 else '₹2,000-5,000',
            'total': '₹700-1,100' if capital < 15000 else '₹2,700-5,800'
        },
        'machineRequirements': [
            'Sewing machine (₹3,000-8,000)',
            'Measuring tape, scissors, pins',
            'Pressing iron and board',
            'Thread rack and needles'
        ],
        'stitchPricingGuide': {
            'simple_blouse': '₹100-150',
            'saree_blouse': '₹150-250',
            'shirt': '₹150-200',
            'pant_alteration': '₹50-100',
            'dress': '₹200-400',
            'kids_clothes': '₹80-120'
        },
        'customerMeasurementTips': [
            'Take precise measurements with measuring tape',
            'Note preferences: loose/tight fit',
            'Take reference photos if available',
            'Keep customer contact and backup measurement'
        ],
        'seasonalDemandStrategy': {
            'summer': 'Light clothing, cotton dresses, kids summer wear',
            'winter': 'Warm clothes, sweaters, heavy fabrics',
            'wedding_season': 'Special occasion dresses, Indian wear customization',
            'festival': 'Traditional wear (sarees, lehenga, kurtis)',
            'school_season': 'School uniforms, kids clothes'
        },
        'boutiqueExpansionPlan': {
            'stage1': 'Home-based tailoring with 5-8 customers/day',
            'stage2': 'Small shop (4x8 space) + designer clothing',
            'stage3': 'Full boutique with in-house design + tailoring',
            'stage4': 'Multi-location boutique chain'
        },
        'roadmap': {
            'stage1_preparation': {
                'title': 'Preparation',
                'tasks': [
                    'Check/repair your sewing machine',
                    'Arrange measuring tools accurately',
                    'Learn latest dress cutting techniques',
                    'Gather reference designs (Instagram, Pinterest)'
                ]
            },
            'stage2_setup': {
                'title': 'Setup',
                'tasks': [
                    'Create pricing list for common clothes',
                    'Design simple business card',
                    'Open WhatsApp Business account',
                    'Create portfolio with before/after photos'
                ]
            },
            'stage3_launch': {
                'title': 'Start Taking Orders',
                'tasks': [
                    'Offer first 5 customers special discount (20-30%)',
                    'Post testimonials and photos on social media',
                    'Join local women business WhatsApp groups',
                    'Collect detailed feedback and reviews'
                ]
            },
            'stage4_growth': {
                'title': 'Growth',
                'tasks': [
                    'Design and sell own collection',
                    'Partner with NGOs/women groups for bulk orders',
                    'Join online market (Instagram Shop, Facebook Store)',
                    'Consider small physical shop'
                ]
            }
        }
    }


def get_teaching_business_guidance(profile):
    """Generates detailed guidance for teaching/tuition business"""
    return {
        'skill': 'Teaching',
        'businessModel': 'Home Tuition / Online Coaching',
        'incomeEstimate': {
            'daily': '₹400-800',
            'monthly': '₹12,000-24,000',
        },
        'subjectSpecialization': [
            'Math & Science (High demand)',
            'English & Languages',
            'Competitive exam coaching (JEE, NEET, etc.)',
            'School subject tuition'
        ],
        'onlineVsOfflineModel': {
            'offline': {
                'setup': '₹2,000-5,000',
                'perSessionRate': '₹200-400',
                'advantage': 'Personal touch, flexible timing',
                'challenge': 'Travel time, geography limited'
            },
            'online': {
                'setup': '₹5,000-10,000',
                'perSessionRate': '₹300-600',
                'advantage': 'Reach wider students, flexible location',
                'challenge': 'Technology requirement, internet needed'
            }
        },
        'feeStructureGuide': {
            'school_tuition': '₹200-400 per hour',
            'competitive_exam': '₹500-1000 per hour',
            'skill_based': '₹300-500 per hour',
            'group_classes': '₹100-200 per student'
        },
        'studentTargetGroup': [
            'School-going children (Class IV-X)',
            'College students',
            'Competitive exam aspirants',
            'Working professionals (skill development)'
        ],
        'growthViaYoutubeCoachingCenter': {
            'youtube': 'Free content building + channel monetization',
            'online_coaching': 'Paid courses on Teachable, Udemy',
            'coaching_center': 'Hire teachers, manage multiple centers'
        },
        'roadmap': {
            'stage1': 'Start with 3-5 home tuition students',
            'stage2': 'Add online courses + reach 20+ students',
            'stage3': 'Create YouTube channel + online paid content',
            'stage4': 'Own coaching center with team'
        }
    }


def get_handicrafts_business_guidance(profile):
    """Generates detailed guidance for handicrafts business"""
    return {
        'skill': 'Handicrafts',
        'businessModel': 'Online & Offline Handmade Sale',
        'incomeEstimate': {
            'daily': '₹300-500',
            'monthly': '₹9,000-15,000',
        },
        'rawMaterialSourcing': [
            'Local suppliers for raw materials',
            'Buy in bulk to reduce cost',
            'Maintain supplier relationships',
            'Check quality before purchase'
        ],
        'onlineMarketplaces': [
            'Etsy (International buyers)',
            'Instagram Shop (Local + Global)',
            'Amazon Handmade',
            'Facebook Marketplace',
            'Your own website'
        ],
        'craftPricingGuide': {
            'simple_items': '₹200-500',
            'medium_complexity': '₹500-1500',
            'complex_items': '₹1500-5000',
            'markup': 'Cost + 200-300% for profit'
        },
        'exhibitionParticipation': [
            'Local craft fairs (Monthly)',
            'Women entrepreneur exhibitions',
            'Seasonal festivals',
            'Online virtual exhibitions'
        ],
        'bulkOrderHandling': [
            'Negotiate pricing for bulk orders',
            'Plan production schedule',
            'Maintain quality consistency',
            'Build long-term client relationships'
        ],
        'roadmap': {
            'stage1': 'Produce and sell locally via WhatsApp/social media',
            'stage2': 'List on online marketplaces (Etsy, Instagram)',
            'stage3': 'Participate in exhibitions and events',
            'stage4': 'Hire helpers and scale production'
        }
    }


def get_generic_business_guidance(profile):
    """Fallback guidance for other skills"""
    skill = profile.get('skills', 'General Business').split(',')[0].strip()
    
    return {
        'skill': skill,
        'businessModel': f'{skill}-Based Service/Product Business',
        'incomeEstimate': {
            'daily': '₹300-500',
            'monthly': '₹9,000-15,000',
        },
        'roadmap': {
            'stage1': 'Research market demand',
            'stage2': 'Create service/product offering',
            'stage3': 'Start with friends and family',
            'stage4': 'Expand reach via social media'
        },
        'tip': f'Focus on what makes your {skill} unique!'
    }


def generate_personalized_guidance(profile):
    """Main function to generate personalized business guidance"""
    skill = profile.get('skills', '').lower().split(',')[0].strip()
    
    if 'cook' in skill or 'food' in skill or 'bake' in skill:
        return get_cooking_business_guidance(profile)
    elif 'tailor' in skill or 'stitch' in skill or 'sew' in skill:
        return get_tailoring_business_guidance(profile)
    elif 'teach' in skill or 'tuition' in skill or 'coaching' in skill:
        return get_teaching_business_guidance(profile)
    elif 'craft' in skill or 'handicraft' in skill or 'art' in skill:
        return get_handicrafts_business_guidance(profile)
    else:
        return get_generic_business_guidance(profile)
