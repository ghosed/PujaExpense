import { PurchaseItem, LookUpData, BudgetItem, EmailNotification, RBACRole, UserContext } from '../types';

// Default initial lookups
const DEFAULT_LOOKUP: LookUpData = {
  categories: [
    "Prasad & Bhog",
    "Deity Decorations",
    "Tent & Sound",
    "Cultural Programs",
    "Volunteers Food",
    "Priest Dakshina & Travel",
    "Security & Facilities",
    "Printing & Stationery",
    "Puja Samagri & Rituals",
    "Hall Rental & Cleaning",
    "Logistics & Transport",
    "PR & Media Marketing",
    "Medical & First Aid",
    "Souvenir & Magazine",
    "Idol Immersion / Bisharjan",
    "Youth & Sports Activities",
    "Audio Visual & Photography",
    "Emergency Contingency",
    "Miscellaneous"
  ],
  statuses: ["Estimate", "Actual"],
  payStatuses: ["New", "Accepted", "Rejected", "Paid"],
  purchasers: [
    "Treasurer Direct",
    "Committee Member Reimbursement",
    "Vendor Direct Invoice",
    "Chairman Discretionary Fund"
  ],
  pujas: [
    "Durga Puja",
    "Laxmi Puja",
    "Kali Puja",
    "Saraswati Puja",
    "Sathyana Puja",
    "Siva Puja"
  ],
  payTos: [
    "H-E-B Grocery",
    "Sweet Shop & Catering",
    "Tent Rentals Inc.",
    "Priest Dakshina Fund",
    "City Police Department",
    "Quick Print & Design",
    "Volunteer Petty Cash Panel",
    "Durgabari General Treasurer"
  ],
  payModes: ["Zelle", "Check", "Cash", "Bank Transfer", "HDBS Autopay (No Manual Payment Reqd.)", "Other"],
  catSubcats: {
    "Prasad & Bhog": ["Fruits", "Sweets", "Grocery items", "Disposables"],
    "Deity Decorations": ["Flowers", "Saree/Dhoti", "Ornaments", "Deity Crowns"],
    "Tent & Sound": ["Stage setup", "Sound system hire", "Lighting & Rigging"],
    "Cultural Programs": ["Artist fee", "Accommodation", "Artist Travel", "Sound monitor"],
    "Volunteers Food": ["Lunch", "Dinner", "Snacks & Tea"],
    "Priest Dakshina & Travel": ["Priest Dakshina", "Priest Travel reimbursement"],
    "Security & Facilities": ["Police guards", "Cleaning service", "Waste disposal"],
    "Printing & Stationery": ["Puja flyers", "Banners", "Receipt books"],
    "Puja Samagri & Rituals": ["Havan samagri", "Ganga jal", "Camphor & Incense", "Brass lamps"],
    "Hall Rental & Cleaning": ["Main auditorium", "Kitchen hire", "Sanitation supplies"],
    "Logistics & Transport": ["Truck rental", "Idol transport", "Volunteer fuel"],
    "PR & Media Marketing": ["Social media ads", "Newspaper notice", "Brochures"],
    "Medical & First Aid": ["First aid station", "Doctor honorarium", "Emergency kit"],
    "Souvenir & Magazine": ["Magazine print", "Editorial costs", "Sponsor plaques"],
    "Idol Immersion / Bisharjan": ["Boat/Barge rental", "Crane hire", "Immersion fee"],
    "Youth & Sports Activities": ["Trophies", "Sports gear", "Children prizes"],
    "Audio Visual & Photography": ["Live stream crew", "Photographer fee", "LED screen rental"],
    "Emergency Contingency": ["Reserve fund", "Unforeseen repairs"],
    "Miscellaneous": ["General supplies", "Emergency cash"]
  }
};

// Default initial budgets
const DEFAULT_BUDGETS: BudgetItem[] = [
  { category: "Prasad & Bhog", budget: 6000, spent: 0 },
  { category: "Deity Decorations", budget: 4000, spent: 0 },
  { category: "Tent & Sound", budget: 9000, spent: 0 },
  { category: "Cultural Programs", budget: 5000, spent: 0 },
  { category: "Volunteers Food", budget: 3000, spent: 0 },
  { category: "Priest Dakshina & Travel", budget: 3500, spent: 0 },
  { category: "Security & Facilities", budget: 5000, spent: 0 },
  { category: "Printing & Stationery", budget: 1500, spent: 0 },
  { category: "Puja Samagri & Rituals", budget: 2500, spent: 0 },
  { category: "Hall Rental & Cleaning", budget: 4500, spent: 0 },
  { category: "Logistics & Transport", budget: 2000, spent: 0 },
  { category: "PR & Media Marketing", budget: 1800, spent: 0 },
  { category: "Medical & First Aid", budget: 1000, spent: 0 },
  { category: "Souvenir & Magazine", budget: 3000, spent: 0 },
  { category: "Idol Immersion / Bisharjan", budget: 2500, spent: 0 },
  { category: "Youth & Sports Activities", budget: 1500, spent: 0 },
  { category: "Audio Visual & Photography", budget: 3500, spent: 0 },
  { category: "Emergency Contingency", budget: 3000, spent: 0 },
  { category: "Miscellaneous", budget: 2500, spent: 0 }
];

// Default RBAC mapping
const DEFAULT_RBAC = [
  { role: 'Chairman', email: 'ghosedhdbs@gmail.com' }, // Default login user as Chairman for optimal preview testing!
  { role: 'Chairman', email: 'president@durgabari.org' },
  { role: 'Treasurer', email: 'treasurer@durgabari.org' },
  { role: 'Secretary', email: 'secretary@durgabari.org' },
  { role: 'Secretary', email: 'sec2@durgabari.org' },
  { role: 'DBTreasurer', email: 'dbtreasurer@durgabari.org' }
];

// Default initial items for a realistic dashboard on load
const DEFAULT_ITEMS: PurchaseItem[] = [
  {
    id: 1719582100,
    date: "2026-06-25",
    requester: "Amitava Dey",
    reqEmail: "amitava.dey@durgabari.org",
    reqPhone: "832-555-0120",
    teamLead: "Soumitra Roy",
    tlEmail: "soumitra.roy@durgabari.org",
    category: "Prasad & Bhog",
    description: "Purchase of high-quality Basmati rice, Ghee, and spices for Puja Bhog preparation.",
    amount: 850.00,
    purchaser: "Committee Member Reimbursement",
    payStatus: "Accepted",
    status: "Actual",
    timestamp: "2026-06-25 10:15:32",
    filename: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    puja: "Durga Puja"
  },
  {
    id: 1719593200,
    date: "2026-06-26",
    requester: "Pranab Banerji",
    reqEmail: "pranab.b@durgabari.org",
    reqPhone: "281-555-0144",
    teamLead: "Amitava Dey",
    tlEmail: "amitava.dey@durgabari.org",
    category: "Deity Decorations",
    description: "Traditional flower garlands and Shola decorations imported for main Durga idol.",
    amount: 1200.00,
    purchaser: "Vendor Direct Invoice",
    payStatus: "New",
    status: "Estimate",
    timestamp: "2026-06-26 14:40:00",
    filename: "",
    puja: "Durga Puja"
  },
  {
    id: 1719604300,
    date: "2026-06-27",
    requester: "Ananya Sen",
    reqEmail: "ananya.sen@gmail.com",
    reqPhone: "713-555-0182",
    teamLead: "",
    tlEmail: "",
    category: "Cultural Programs",
    description: "Sound monitor rentals and stage lighting fixtures for Saturday evening performances.",
    amount: 2400.00,
    purchaser: "Vendor Direct Invoice",
    payStatus: "New",
    status: "Estimate",
    timestamp: "2026-06-27 11:05:12",
    filename: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    puja: "Durga Puja"
  },
  {
    id: 1719615400,
    date: "2026-06-27",
    requester: "Rajat K. Guha",
    reqEmail: "rguha@durgabari.org",
    reqPhone: "832-555-0177",
    teamLead: "Treasurer",
    tlEmail: "treasurer@durgabari.org",
    category: "Security & Facilities",
    description: "Police detail and parking management services for peak pushpanjali hours.",
    amount: 1500.00,
    purchaser: "Treasurer Direct",
    payStatus: "Accepted",
    status: "Actual",
    timestamp: "2026-06-27 16:30:45",
    filename: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    puja: "Durga Puja"
  },
  {
    id: 1719626500,
    date: "2026-06-28",
    requester: "Tanuja Mitra",
    reqEmail: "tanuja@gmail.com",
    reqPhone: "281-555-0115",
    teamLead: "Ananya Sen",
    tlEmail: "ananya.sen@gmail.com",
    category: "Miscellaneous",
    description: "First aid kits, sanitizers, and emergency volunteer jackets.",
    amount: 320.00,
    purchaser: "Committee Member Reimbursement",
    payStatus: "Rejected",
    status: "Actual",
    timestamp: "2026-06-28 09:12:01",
    filename: "",
    puja: "Durga Puja"
  }
];

export class GoogleSheetsSimulator {
  // Initialize data in localStorage
  static initialize() {
    if (!localStorage.getItem('puja_sheets_items')) {
      localStorage.setItem('puja_sheets_items', JSON.stringify(DEFAULT_ITEMS));
    }
    if (!localStorage.getItem('puja_sheets_lookup')) {
      localStorage.setItem('puja_sheets_lookup', JSON.stringify(DEFAULT_LOOKUP));
    }
    if (!localStorage.getItem('puja_sheets_budgets')) {
      localStorage.setItem('puja_sheets_budgets', JSON.stringify(DEFAULT_BUDGETS));
    }
    if (!localStorage.getItem('puja_sheets_rbac')) {
      localStorage.setItem('puja_sheets_rbac', JSON.stringify(DEFAULT_RBAC));
    }
    if (!localStorage.getItem('puja_emails')) {
      localStorage.setItem('puja_emails', JSON.stringify([]));
    }
    if (!localStorage.getItem('puja_api_config')) {
      localStorage.setItem('puja_api_config', JSON.stringify({
        useRealAppsScript: false,
        appsScriptUrl: ''
      }));
    }
  }

  // Get current API Config
  static getApiConfig() {
    this.initialize();
    return JSON.parse(localStorage.getItem('puja_api_config') || '{"useRealAppsScript":false,"appsScriptUrl":""}');
  }

  // Save API Config
  static saveApiConfig(useRealAppsScript: boolean, appsScriptUrl: string) {
    localStorage.setItem('puja_api_config', JSON.stringify({ useRealAppsScript, appsScriptUrl }));
  }

  // Fetch live spreadsheet data (Lookups, Budgets, Items, RBAC) from deployed Google Apps Script URL
  static async fetchAndSyncLiveSheet(appsScriptUrl: string): Promise<{ success: boolean; message: string; data?: any }> {
    if (!appsScriptUrl || !appsScriptUrl.trim()) {
      return { success: false, message: "Please provide a valid Google Apps Script Web App URL." };
    }
    try {
      const separator = appsScriptUrl.includes('?') ? '&' : '?';
      const fetchUrl = `${appsScriptUrl.trim()}${separator}action=getData`;
      const response = await fetch(fetchUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      });
      const resJson = await response.json();
      if (resJson && resJson.success && resJson.data) {
        const { lookups, items, budgets, rbac } = resJson.data;
        if (lookups && lookups.categories && lookups.categories.length > 0) {
          localStorage.setItem('puja_sheets_lookup', JSON.stringify(lookups));
        }
        if (items && Array.isArray(items)) {
          localStorage.setItem('puja_sheets_items', JSON.stringify(items));
        }
        if (budgets && Array.isArray(budgets)) {
          localStorage.setItem('puja_sheets_budgets', JSON.stringify(budgets));
        }
        if (rbac && Array.isArray(rbac)) {
          localStorage.setItem('puja_sheets_rbac', JSON.stringify(rbac));
        }
        return {
          success: true,
          message: `Successfully synced! Loaded ${lookups?.categories?.length || 0} Expense Categories and ${items?.length || 0} purchase requests from your Google Sheet.`,
          data: resJson.data
        };
      } else {
        return {
          success: false,
          message: resJson?.message || "Failed to parse data from your Apps Script URL. Ensure you deployed the latest Code.gs script as Web App with 'Anyone' access."
        };
      }
    } catch (err: any) {
      return {
        success: false,
        message: `Network or CORS error connecting to Google Sheet: ${err.message || err}. Ensure your Web App is deployed with 'Who has access: Anyone'.`
      };
    }
  }

  // Get Items
  static getItems(): PurchaseItem[] {
    this.initialize();
    return JSON.parse(localStorage.getItem('puja_sheets_items') || '[]');
  }

  // Save Items
  static saveItems(items: PurchaseItem[]) {
    localStorage.setItem('puja_sheets_items', JSON.stringify(items));
  }

  // Get Lookups
  static getLookup(): LookUpData {
    this.initialize();
    const data = JSON.parse(localStorage.getItem('puja_sheets_lookup') || '{"categories":[],"statuses":[],"payStatuses":[],"purchasers":[],"pujas":[],"payTos":[]}');
    let updated = false;

    // Ensure all default categories are present in localStorage if older version had fewer
    if (!data.categories || data.categories.length < DEFAULT_LOOKUP.categories.length) {
      const existing = new Set(data.categories || []);
      DEFAULT_LOOKUP.categories.forEach(cat => {
        if (!existing.has(cat)) {
          (data.categories = data.categories || []).push(cat);
          updated = true;
        }
      });
    }

    if (!data.pujas || data.pujas.length === 0) {
      data.pujas = DEFAULT_LOOKUP.pujas;
      updated = true;
    }
    if (!data.payTos || data.payTos.length === 0) {
      data.payTos = DEFAULT_LOOKUP.payTos;
      updated = true;
    }
    if (!data.catSubcats) {
      data.catSubcats = DEFAULT_LOOKUP.catSubcats;
      updated = true;
    } else {
      // Merge missing subcategories
      Object.keys(DEFAULT_LOOKUP.catSubcats).forEach(key => {
        if (!data.catSubcats[key]) {
          data.catSubcats[key] = DEFAULT_LOOKUP.catSubcats[key];
          updated = true;
        }
      });
    }
    if (!data.payModes || data.payModes.length === 0) {
      data.payModes = DEFAULT_LOOKUP.payModes;
      updated = true;
    } else {
      const existingModes = new Set(data.payModes || []);
      DEFAULT_LOOKUP.payModes.forEach(mode => {
        if (!existingModes.has(mode)) {
          data.payModes.push(mode);
          updated = true;
        }
      });
    }
    if (updated) {
      localStorage.setItem('puja_sheets_lookup', JSON.stringify(data));
    }
    return data;
  }

  // Add a new custom category dynamically
  static addCustomCategory(newCategory: string): { success: boolean; message: string } {
    if (!newCategory || !newCategory.trim()) {
      return { success: false, message: "Category name cannot be empty." };
    }
    const clean = newCategory.trim();
    const lookup = this.getLookup();
    if (lookup.categories.includes(clean)) {
      return { success: false, message: "Category already exists." };
    }
    lookup.categories.push(clean);
    lookup.catSubcats[clean] = ["General"];
    localStorage.setItem('puja_sheets_lookup', JSON.stringify(lookup));

    const budgets = this.getBudgets();
    if (!budgets.some(b => b.category === clean)) {
      budgets.push({ category: clean, budget: 1000, spent: 0 });
      this.saveBudgets(budgets);
    }
    return { success: true, message: `Added custom category: ${clean}` };
  }

  // Get Budgets
  static getBudgets(): BudgetItem[] {
    this.initialize();
    const items = this.getItems();
    const budgets: BudgetItem[] = JSON.parse(localStorage.getItem('puja_sheets_budgets') || '[]');
    
    // Calculate spent amount dynamically
    return budgets.map(b => {
      const categorySpent = items
        .filter(item => item.category === b.category && item.payStatus === 'Accepted')
        .reduce((sum, item) => sum + item.amount, 0);
      return {
        ...b,
        spent: categorySpent
      };
    });
  }

  // Save Budgets
  static saveBudgets(budgets: BudgetItem[]) {
    localStorage.setItem('puja_sheets_budgets', JSON.stringify(budgets));
  }

  // Get RBAC mapping
  static getRBAC() {
    this.initialize();
    return JSON.parse(localStorage.getItem('puja_sheets_rbac') || '[]');
  }

  // Save RBAC
  static saveRBAC(rbac: { role: string, email: string }[]) {
    localStorage.setItem('puja_sheets_rbac', JSON.stringify(rbac));
  }

  // Determine user role
  static getUserRole(email: string): UserContext {
    const rbac = this.getRBAC();
    const cleanEmail = email.trim().toLowerCase();
    
    if (!cleanEmail) {
      return {
        email: '',
        role: 'General',
        isObserver: false,
        isExecutive: false
      };
    }

    const roles = rbac.filter((r: any) => r.email.trim().toLowerCase() === cleanEmail);
    
    if (roles.some((r: any) => r.role === 'Chairman' || r.role === 'President')) {
      return { email, role: 'Chairman', isObserver: false, isExecutive: true };
    }
    if (roles.some((r: any) => r.role === 'Treasurer')) {
      return { email, role: 'Treasurer', isObserver: false, isExecutive: true };
    }
    if (roles.some((r: any) => r.role === 'Secretary')) {
      return { email, role: 'Secretary', isObserver: true, isExecutive: true };
    }
    if (roles.some((r: any) => r.role === 'DBTreasurer')) {
      return { email, role: 'DBTreasurer', isObserver: true, isExecutive: false };
    }

    return {
      email,
      role: 'General',
      isObserver: false,
      isExecutive: false
    };
  }

  // Simulated Email Logs
  static getEmails(): EmailNotification[] {
    this.initialize();
    return JSON.parse(localStorage.getItem('puja_emails') || '[]');
  }

  static clearEmails() {
    localStorage.setItem('puja_emails', JSON.stringify([]));
  }

  // Log a simulated email
  static logEmail(recipient: string, subject: string, body: string, type: EmailNotification['type']) {
    const emails = this.getEmails();
    const newEmail: EmailNotification = {
      id: 'email_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      recipient,
      subject,
      body,
      sentAt: new Date().toLocaleTimeString(),
      type
    };
    emails.unshift(newEmail); // Add to beginning
    localStorage.setItem('puja_emails', JSON.stringify(emails));
  }

  // Create purchase request (Simulates Server-side process in Code.gs)
  static addPurchaseRequest(formData: Omit<PurchaseItem, 'id' | 'date' | 'payStatus' | 'timestamp'>) {
    const items = this.getItems();
    const timestampMs = Date.now();
    const dateObj = new Date();
    
    const newItem: PurchaseItem = {
      ...formData,
      id: Math.floor(timestampMs / 1000), // Integer ID based on timestamp
      date: dateObj.toISOString().split('T')[0], // Creation Date
      payStatus: 'New', // Default status
      timestamp: dateObj.toLocaleString()
    };

    items.unshift(newItem); // Add new item to top
    this.saveItems(items);

    // TRIGGER EMAIL SIMULATION WORKFLOWS (Simulating Google Apps Script MailApp/GmailApp)
    const execs = this.getRBAC();
    const presidentEmail = execs.find((e: any) => e.role === 'Chairman' || e.role === 'President')?.email || 'president@durgabari.org';
    const treasurerEmails = execs.filter((e: any) => e.role === 'Treasurer').map((e: any) => e.email);
    const treasurerEmailList = treasurerEmails.length > 0 ? treasurerEmails : ['treasurer@durgabari.org'];
    const secretaryEmails = execs.filter((e: any) => e.role === 'Secretary').map((e: any) => e.email);
    const secretaryEmailList = secretaryEmails.length > 0 ? secretaryEmails : ['secretary@durgabari.org'];

    const isActual = newItem.status === 'Actual';
    const reqType = isActual ? 'Payment' : 'Purchase';
    const reqTypeLower = isActual ? 'payment' : 'purchase';

    // Calculate budget check: warnings for 25% single item threshold or 85% cumulative threshold
    const budgets = this.getBudgets();
    const catBudget = budgets.find((b: any) => b.category === newItem.category);
    const budgetAmount = catBudget ? catBudget.budget : 0;

    let overTenPercentWarning = '';
    if (budgetAmount > 0) {
      const isOverTwentyFivePercent = newItem.amount > (budgetAmount * 0.25);
      if (isOverTwentyFivePercent) {
        overTenPercentWarning += `<p style="color: #ef4444; font-weight: bold; margin: 5px 0; font-size: 14px;">Note: The submitted amount is greater than 25% of the budget.</p>`;
      }

      // Sum cumulative totals for this category (excluding Rejected)
      const categoryItems = items.filter((item: any) => 
        item.category === newItem.category && 
        item.payStatus !== 'Rejected'
      );
      const cumulativeTotal = categoryItems.reduce((sum: number, item: any) => sum + item.amount, 0);
      const isOverEightyFivePercent = cumulativeTotal > (budgetAmount * 0.85);
      if (isOverEightyFivePercent) {
        overTenPercentWarning += `<p style="color: #ef4444; font-weight: bold; margin: 5px 0; font-size: 14px;">Note: The cumulative total request for this category is greater than 85% of the budget.</p>`;
      }
    }

    // 1. Requester Confirmation
    const reqBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #d97706; margin-top: 0;">Houston Durgabari Puja Committee</h2>
        <h3 style="color: #475569;">${reqType} Request Submitted Successfully</h3>
        <p>Dear <strong>${newItem.requester}</strong>,</p>
        <p>Your ${reqTypeLower} request has been recorded and is currently in queue for approval. Details are below:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
          <tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold; width: 35%;">Item ID:</td><td style="padding: 8px; font-family: monospace;">#${newItem.id}</td></tr>
          <tr><td style="padding: 8px; font-weight: bold;">Category:</td><td style="padding: 8px;">${newItem.category}</td></tr>
          <tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Sub Category:</td><td style="padding: 8px;">${newItem.subCategory || ''}</td></tr>
          <tr><td style="padding: 8px; font-weight: bold;">Associated Puja:</td><td style="padding: 8px;">${newItem.puja || 'General'}</td></tr>
          ${newItem.payTo ? `<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Pay To:</td><td style="padding: 8px;">${newItem.payTo}</td></tr>` : ''}
          <tr><td style="padding: 8px; font-weight: bold;">Description:</td><td style="padding: 8px;">${newItem.description}</td></tr>
          <tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Amount:</td><td style="padding: 8px; color: #b45309; font-weight: bold;">$${newItem.amount.toFixed(2)} USD</td></tr>
          <tr><td style="padding: 8px; font-weight: bold;">Status Type:</td><td style="padding: 8px;">${newItem.status}</td></tr>
          <tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Purchaser:</td><td style="padding: 8px;">${newItem.purchaser}</td></tr>
          ${newItem.filename ? `
          <tr>
            <td style="padding: 8px; font-weight: bold;">Supporting Document(s):</td>
            <td style="padding: 8px;">
              ${newItem.filename.split(',').map((url, uidx) => {
                const trimmed = url.trim();
                const label = newItem.filename.split(',').length > 1 ? `Doc ${uidx + 1}` : 'View Attached Document';
                return `<a href="${trimmed}" target="_blank" style="color: #b45309; font-weight: bold; margin-right: 12px; text-decoration: underline;">${label}</a>`;
              }).join('')}
            </td>
          </tr>
          ` : ''}
        </table>
        <p style="color: #64748b; font-size: 13px;">This is an automated confirmation email. You will be notified once the decision is processed.</p>
      </div>
    `;
    this.logEmail(newItem.reqEmail, `[SUBMITTED] ${reqType} Request Confirmation #${newItem.id}`, reqBody, 'Requester');

    // 2. Team Lead Notification
    if (newItem.tlEmail && newItem.teamLead) {
      const tlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #d97706; margin-top: 0;">Houston Durgabari Puja Committee</h2>
          <h3 style="color: #475569;">${reqType} Notification for Team Lead Verification</h3>
          <p>Dear <strong>${newItem.teamLead}</strong>,</p>
          <p>A member of your team, <strong>${newItem.requester}</strong> (${newItem.reqEmail}), has submitted a ${reqTypeLower} request for your review and budget awareness.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
            <tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold; width: 35%;">Item ID:</td><td style="padding: 8px; font-family: monospace;">#${newItem.id}</td></tr>
            <tr><td style="padding: 8px; font-weight: bold;">Category:</td><td style="padding: 8px;">${newItem.category}</td></tr>
            <tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Sub Category:</td><td style="padding: 8px;">${newItem.subCategory || ''}</td></tr>
            <tr><td style="padding: 8px; font-weight: bold;">Associated Puja:</td><td style="padding: 8px;">${newItem.puja || 'General'}</td></tr>
            ${newItem.payTo ? `<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Pay To:</td><td style="padding: 8px;">${newItem.payTo}</td></tr>` : ''}
            <tr><td style="padding: 8px; font-weight: bold;">Description:</td><td style="padding: 8px;">${newItem.description}</td></tr>
            <tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Amount:</td><td style="padding: 8px; color: #b45309; font-weight: bold;">$${newItem.amount.toFixed(2)} USD</td></tr>
            <tr><td style="padding: 8px; font-weight: bold;">Purchaser:</td><td style="padding: 8px;">${newItem.purchaser}</td></tr>
          </table>
          <p>No immediate email action is required from you. The Puja President and Secretary will evaluate this request shortly.</p>
        </div>
      `;
      this.logEmail(newItem.tlEmail, `[INFO] Team ${reqType} Request by ${newItem.requester} #${newItem.id}`, tlBody, 'TeamLead');
    }

    // 3. Treasurer / Secretary Notification
    const treasBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #d97706; margin-top: 0;">Houston Durgabari Puja Committee</h2>
        <h3 style="color: #475569;">New ${reqType} Request Alert (Treasurer/Secretary Copy)</h3>
        <p>A new ${reqTypeLower} request has been submitted for budget tracking and recording:</p>
        ${overTenPercentWarning}
        <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
          <tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold; width: 35%;">Item ID:</td><td style="padding: 8px; font-family: monospace;">#${newItem.id}</td></tr>
          <tr><td style="padding: 8px; font-weight: bold;">Requester:</td><td style="padding: 8px;">${newItem.requester} (${newItem.reqEmail})${newItem.reqPhone ? ` / ${newItem.reqPhone}` : ''}</td></tr>
          <tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Category:</td><td style="padding: 8px;">${newItem.category}</td></tr>
          <tr><td style="padding: 8px; font-weight: bold;">Sub Category:</td><td style="padding: 8px;">${newItem.subCategory || ''}</td></tr>
          <tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Associated Puja:</td><td style="padding: 8px;">${newItem.puja || 'General'}</td></tr>
          ${newItem.payTo ? `<tr><td style="padding: 8px; font-weight: bold;">Pay To:</td><td style="padding: 8px;">${newItem.payTo}</td></tr>` : ''}
          <tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Description:</td><td style="padding: 8px;">${newItem.description}</td></tr>
          <tr><td style="padding: 8px; font-weight: bold;">Amount:</td><td style="padding: 8px; color: #b45309; font-weight: bold;">$${newItem.amount.toFixed(2)} USD</td></tr>
          <tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Purchaser:</td><td style="padding: 8px;">${newItem.purchaser}</td></tr>
          <tr><td style="padding: 8px; font-weight: bold;">Status:</td><td style="padding: 8px;">${newItem.status}</td></tr>
        </table>
        <p>This has been recorded in the central ledger sheet. This is a read-only tracking alert.</p>
      </div>
    `;
    treasurerEmailList.forEach((treasEmail: string) => {
      this.logEmail(treasEmail, `[TREASURY ALERT] New ${reqType} Request #${newItem.id}`, treasBody, 'Treasurer');
    });
    secretaryEmailList.forEach((secEmail: string) => {
      this.logEmail(secEmail, `[SECRETARY COPY] New ${reqType} Request #${newItem.id}`, treasBody, 'Treasurer');
    });

    // 4. Chairman Action Email
    // Set up local web app parameter links to simulate quick approvals in our actual app environment
    const currentBaseUrl = window.location.origin;
    const acceptUrl = `${currentBaseUrl}/?action=accept&id=${newItem.id}`;
    const rejectUrl = `${currentBaseUrl}/?action=reject&id=${newItem.id}`;

    const presBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #d97706; margin-top: 0;">Houston Durgabari Puja Committee</h2>
        <h3 style="color: #b45309; border-bottom: 2px solid #fef3c7; padding-bottom: 8px;">ACTION REQUIRED: Approve ${reqType} Request</h3>
        <p>Dear Puja Chairman,</p>
        <p>A new ${reqTypeLower} request has been submitted and awaits your executive decision:</p>
        ${overTenPercentWarning}
        <div style="background: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px; margin: 15px 0;">
          <strong>Requester:</strong> ${newItem.requester} (${newItem.reqEmail}${newItem.reqPhone ? `, Phone: ${newItem.reqPhone}` : ''})<br/>
          <strong>Associated Puja:</strong> ${newItem.puja || 'General'}<br/>
          <strong>Category:</strong> ${newItem.category}<br/>
          <strong>Sub Category:</strong> ${newItem.subCategory || ''}<br/>
          ${newItem.payTo ? `<strong>Pay To:</strong> ${newItem.payTo}<br/>` : ''}
          <strong>Amount:</strong> <span style="font-size: 18px; color: #b45309; font-weight: bold;">$${newItem.amount.toFixed(2)} USD</span><br/>
          <strong>Description:</strong> ${newItem.description}<br/>
          <strong>Purchaser:</strong> ${newItem.purchaser} (${newItem.status})
        </div>
        
        <p style="font-weight: bold; margin-top: 25px; text-align: center;">Choose an executive action below to process instantly:</p>
        
        <div style="display: flex; justify-content: center; gap: 15px; margin: 20px 0; text-align: center;">
          <a href="${acceptUrl}" style="background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; margin-right: 10px; display: inline-block;">[ACCEPT REQUEST]</a>
          <a href="${rejectUrl}" style="background-color: #ef4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">[REJECT / CANCEL]</a>
        </div>
        
        <p style="color: #64748b; font-size: 12px; text-align: center; margin-top: 20px;">
          Clicking these links will process the request in Google Sheets and immediately notify the team lead and requester of the decision.
        </p>
      </div>
    `;
    this.logEmail(presidentEmail, `[ACTION REQUIRED] ${reqType} Approval Request #${newItem.id}`, presBody, 'Chairman');

    return {
      success: true,
      item: newItem
    };
  }

  // Update item status & send final notification if appropriate (Code.gs function simulation)
  static updateItemStatus(id: number, newPayStatus: 'Accepted' | 'Rejected' | 'Paid'): { success: boolean, message: string } {
    const items = this.getItems();
    const index = items.findIndex(item => item.id === id);
    if (index === -1) {
      return { success: false, message: `Purchase request ID #${id} not found.` };
    }

    const item = items[index];
    const oldStatus = item.payStatus;
    item.payStatus = newPayStatus;
    this.saveItems(items);

    // Notify requester and Team Lead if rejected or accepted
    if (newPayStatus === 'Accepted' || newPayStatus === 'Rejected') {
      const isAccepted = newPayStatus === 'Accepted';
      const statusText = isAccepted ? 'ACCEPTED' : 'REJECTED';
      const color = isAccepted ? '#10b981' : '#ef4444';

      const isActual = item.status === 'Actual';
      const reqType = isActual ? 'Payment' : 'Purchase';
      const reqTypeLower = isActual ? 'payment' : 'purchase';

      const decisionBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #d97706; margin-top: 0;">Houston Durgabari Puja Committee</h2>
          <h3 style="color: ${color};">${reqType} Request Decision: ${statusText}</h3>
          <p>Dear <strong>${item.requester}</strong>,</p>
          <p>Your ${reqTypeLower} request with ID <strong>#${item.id}</strong> has been <strong>${statusText.toLowerCase()}</strong> by the Puja committee executive board.</p>
          <div style="border-left: 4px solid ${color}; padding: 12px; margin: 15px 0; background-color: #f8fafc;">
            <strong>Category:</strong> ${item.category}<br/>
            <strong>Sub Category:</strong> ${item.subCategory || ''}<br/>
            <strong>Amount:</strong> $${item.amount.toFixed(2)} USD<br/>
            <strong>Description:</strong> ${item.description}<br/>
            <strong>Decision:</strong> <span style="font-weight: bold; color: ${color};">${statusText}</span>
          </div>
          <p>If you have any questions, please contact the Puja Treasurer or Chairman.</p>
        </div>
      `;

      // Send to requester
      this.logEmail(item.reqEmail, `[DECISION: ${statusText}] ${reqType} Request #${item.id}`, decisionBody, 'Requester');

      // Send to team lead if exists
      if (item.tlEmail) {
        this.logEmail(item.tlEmail, `[DECISION: ${statusText}] Team ${reqType} Request #${item.id}`, decisionBody, 'TeamLead');
      }

      // Send to DBTreasurer ONLY after an Actual payment request is accepted
      if (isAccepted && isActual) {
        const execs = this.getRBAC();
        const dbTreasurerEmails = execs.filter((e: any) => e.role === 'DBTreasurer').map((e: any) => e.email);
        const dbTreasurerList = dbTreasurerEmails.length > 0 ? dbTreasurerEmails : ['dbtreasurer@durgabari.org'];
        const selectedPayMode = item.payMode || 'Selected Payment Mode';
        const zelleInfo = (item.zelleId || '').trim();
        const payModeLower = selectedPayMode.toLowerCase();

        let payDetailLine = '';
        if (payModeLower === 'zelle' && zelleInfo) {
          payDetailLine = `<strong>Zelle ID:</strong> ${zelleInfo}<br/>`;
        } else if (payModeLower === 'other' && zelleInfo) {
          payDetailLine = `<strong>Payment Instructions:</strong> ${zelleInfo}<br/>`;
        } else if (zelleInfo) {
          payDetailLine = `<strong>Payment Details:</strong> ${zelleInfo}<br/>`;
        }

        const dbTreasBody = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
            <h2 style="color: #d97706; margin-top: 0;">Houston Durgabari Puja Committee</h2>
            <h3 style="color: #10b981; border-bottom: 2px solid #a7f3d0; padding-bottom: 8px;">[ACTION REQUIRED] Payment Request Approved for Payment</h3>
            <p>Dear Durgabari Treasurer,<br/>The subject Payment Request is approved for payment by the Puja Committee and to make payment as per details below.</p>
            <div style="background: #f8fafc; border-left: 4px solid #10b981; padding: 12px; margin: 15px 0;">
              <strong>Item ID:</strong> #${item.id}<br/>
              <strong>Requester:</strong> ${item.requester} (${item.reqEmail}${item.reqPhone ? `, Phone: ${item.reqPhone}` : ''})<br/>
              <strong>Category:</strong> ${item.category}<br/>
              <strong>Sub Category:</strong> ${item.subCategory || ''}<br/>
              <strong>Amount:</strong> <span style="font-size: 16px; color: #10b981; font-weight: bold;">$${item.amount.toFixed(2)} USD</span><br/>
              <strong>Description:</strong> ${item.description}<br/>
              ${item.payTo ? `<strong>Pay To:</strong> ${item.payTo}<br/>` : ''}
              <strong>Payment Mode:</strong> ${selectedPayMode}<br/>
              ${payDetailLine}
              <strong>Status:</strong> Approved / Actual Payment
            </div>
            <p style="color: #64748b; font-size: 12px; margin-top: 20px;">
              Please proceed with processing the payment as requested.
            </p>
          </div>
        `;

        dbTreasurerList.forEach((dbEmail: string) => {
          this.logEmail(dbEmail, `[ACTION REQUIRED] Payment Request Approved for Payment #${item.id}`, dbTreasBody, 'DBTreasurer');
        });
      }
    }

    return {
      success: true,
      message: `Successfully updated item #${id} status from ${oldStatus} to ${newPayStatus}.`
    };
  }
}
