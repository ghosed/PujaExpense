import React, { useRef, useState } from 'react';
import { 
  User, Mail, Phone, DollarSign, Briefcase, FileText, Upload, 
  Trash2, X, Sparkles, Send, CheckCircle, Search, Link2, AlertTriangle
} from 'lucide-react';
import { LookUpData, PurchaseItem } from '../types';
import { GoogleSheetsSimulator } from '../utils/googleSheetsSimulator';

interface FormTabProps {
  lookups: LookUpData;
  onSubmit: (formData: Omit<PurchaseItem, 'id' | 'date' | 'payStatus' | 'timestamp'>) => void;
  defaultRequesterEmail: string;
}

interface PaymentRequestItem {
  puja: string;
  category: string;
  subCategory: string;
  amount: string;
  payTo: string;
  description: string;
  files: File[];
  estimateId?: number;
}

export default function FormTab({ lookups, onSubmit, defaultRequesterEmail }: FormTabProps) {
  // Common Profile states
  const [requesterName, setRequesterName] = useState('');
  const [requesterEmail, setRequesterEmail] = useState(defaultRequesterEmail || '');
  const [requesterPhone, setRequesterPhone] = useState('');
  const [teamLeadName, setTeamLeadName] = useState('');
  const [teamLeadEmail, setTeamLeadEmail] = useState('');

  // Status Type (Estimate or Actual)
  const [status, setStatus] = useState<'Estimate' | 'Actual'>('Estimate');

  // Single Estimate states
  const [category, setCategory] = useState('');
  const [puja, setPuja] = useState('');
  const [amount, setAmount] = useState('');
  const [purchaser, setPurchaser] = useState('');
  const [description, setDescription] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [payTo, setPayTo] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Multi-Payment requests state (Actual mode)
  const [requestCount, setRequestCount] = useState<number>(1);
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequestItem[]>([
    { puja: '', category: '', subCategory: '', amount: '', payTo: '', description: '', files: [] }
  ]);
  const [payMode, setPayMode] = useState('');
  const [zelleId, setZelleId] = useState('');

  // Status & Validation states
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [submittedItemId, setSubmittedItemId] = useState<number | null>(null);
  const [submittedCount, setSubmittedCount] = useState<number>(1);

  // Sync default email if logged-in user changes
  React.useEffect(() => {
    if (defaultRequesterEmail && !requesterEmail) {
      setRequesterEmail(defaultRequesterEmail);
    }
  }, [defaultRequesterEmail]);

  // Reset single sub-category when single category changes (Estimate)
  React.useEffect(() => {
    setSubCategory('');
  }, [category]);

  // Helper to calculate total amount of Actual payments linked to an Estimate ID
  const getLinkedActualsTotal = (estimateId: number) => {
    try {
      const allItems = GoogleSheetsSimulator.getItems();
      return allItems
        .filter((item: PurchaseItem) => 
          item.status === 'Actual' && 
          Number(item.estimateId) === Number(estimateId) && 
          item.payStatus !== 'Rejected' &&
          item.payStatus !== 'Cancelled'
        )
        .reduce((sum: number, item: PurchaseItem) => sum + (Number(item.amount) || 0), 0);
    } catch (err) {
      return 0;
    }
  };

  // Query accepted estimates for the entered email address with remaining balance available
  const getApprovedEstimatesForEmail = (email: string) => {
    if (!email.trim()) return [];
    try {
      const allItems = GoogleSheetsSimulator.getItems();
      return allItems.filter((item: PurchaseItem) => {
        if (
          item.status !== 'Estimate' || 
          item.reqEmail.toLowerCase() !== email.trim().toLowerCase() || 
          item.payStatus !== 'Accepted'
        ) {
          return false;
        }
        const estAmount = Number(item.amount) || 0;
        const linkedTotal = getLinkedActualsTotal(item.id);
        const availableAmount = estAmount - linkedTotal;
        return availableAmount > 0.005;
      });
    } catch (err) {
      console.error("Error fetching items from simulator:", err);
      return [];
    }
  };

  // Handle changing the number of payment requests
  const handleRequestCountChange = (count: number) => {
    setRequestCount(count);
    setPaymentRequests(prev => {
      const current = [...prev];
      if (count > current.length) {
        for (let i = current.length; i < count; i++) {
          current.push({ puja: '', category: '', subCategory: '', amount: '', payTo: '', description: '', files: [] });
        }
      } else if (count < current.length) {
        return current.slice(0, count);
      }
      return current;
    });
  };

  // Pre-fill fields for a specific payment request when linking an approved estimate
  const handleLinkEstimate = (index: number, estimate: PurchaseItem) => {
    setPaymentRequests(prev => prev.map((item, idx) => {
      if (idx === index) {
        return {
          ...item,
          puja: estimate.puja || '',
          category: estimate.category || '',
          description: estimate.description || '',
          amount: estimate.amount.toString(),
          estimateId: estimate.id
        };
      }
      return item;
    }));
  };

  // Unlink an estimate from a payment request
  const handleUnlinkEstimate = (index: number) => {
    setPaymentRequests(prev => prev.map((item, idx) => {
      if (idx === index) {
        return {
          ...item,
          puja: '',
          category: '',
          subCategory: '',
          description: '',
          amount: '',
          estimateId: undefined
        };
      }
      return item;
    }));
  };

  // File Upload Handlers (for Estimate Mode)
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (uploadedFiles: FileList | File[]) => {
    const validTypes = [
      'application/pdf', 
      'image/jpeg', 
      'image/png', 
      'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    const newFiles: File[] = [];
    let fileError = '';

    for (let i = 0; i < uploadedFiles.length; i++) {
      const uFile = uploadedFiles[i];
      if (uFile.size > 5 * 1024 * 1024) {
        fileError = `File "${uFile.name}" exceeds 5MB limit.`;
        continue;
      }
      if (!validTypes.includes(uFile.type) && !uFile.name.match(/\.(pdf|jpg|jpeg|png|doc|docx)$/i)) {
        fileError = `Invalid format for "${uFile.name}". Please upload PDF, JPG, PNG or DOC.`;
        continue;
      }
      if (files.some(f => f.name === uFile.name && f.size === uFile.size)) {
        continue;
      }
      newFiles.push(uFile);
    }

    if (fileError) {
      setErrors(prev => ({ ...prev, file: fileError }));
    } else {
      setErrors(prev => {
        const copy = { ...prev };
        delete copy.file;
        return copy;
      });
    }

    if (newFiles.length > 0) {
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Dynamic files management for Actual mode (at least 1 mandatory file per request)
  const handleFilesForIndex = (index: number, uploadedFiles: FileList | File[]) => {
    const validTypes = [
      'application/pdf', 
      'image/jpeg', 
      'image/png', 
      'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    const newFiles: File[] = [];
    let fileError = '';

    for (let i = 0; i < uploadedFiles.length; i++) {
      const uFile = uploadedFiles[i];
      if (uFile.size > 5 * 1024 * 1024) {
        fileError = `File "${uFile.name}" exceeds 5MB limit.`;
        continue;
      }
      if (!validTypes.includes(uFile.type) && !uFile.name.match(/\.(pdf|jpg|jpeg|png|doc|docx)$/i)) {
        fileError = `Invalid format for "${uFile.name}". Please upload PDF, JPG, PNG or DOC.`;
        continue;
      }
      newFiles.push(uFile);
    }

    const errKey = `req-${index}-file`;
    if (fileError) {
      setErrors(prev => ({ ...prev, [errKey]: fileError }));
    } else {
      setErrors(prev => {
        const copy = { ...prev };
        delete copy[errKey];
        return copy;
      });
    }

    if (newFiles.length > 0) {
      setPaymentRequests(prev => prev.map((item, idx) => {
        if (idx === index) {
          const existing = item.files || [];
          const merged = [...existing];
          newFiles.forEach(nf => {
            if (!merged.some(f => f.name === nf.name && f.size === nf.size)) {
              merged.push(nf);
            }
          });
          return { ...item, files: merged };
        }
        return item;
      }));
    }
  };

  const removeFileForIndex = (reqIdx: number, fileIdx: number) => {
    setPaymentRequests(prev => prev.map((item, idx) => {
      if (idx === reqIdx) {
        return { ...item, files: item.files.filter((_, fIdx) => fIdx !== fileIdx) };
      }
      return item;
    }));
  };

  // Clear Form fields
  const clearForm = () => {
    setRequesterName('');
    setRequesterEmail(defaultRequesterEmail || '');
    setRequesterPhone('');
    setTeamLeadName('');
    setTeamLeadEmail('');
    setCategory('');
    setPuja('');
    setAmount('');
    setPurchaser('');
    setStatus('Estimate');
    setDescription('');
    setPayTo('');
    setSubCategory('');
    setFiles([]);
    setErrors({});
    setRequestCount(1);
    setPaymentRequests([
      { puja: '', category: '', subCategory: '', amount: '', payTo: '', description: '', files: [] }
    ]);
    setPayMode('');
    setZelleId('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isValidEmail = (email: string) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email.trim());
  };

  const isValidPhone = (phone: string) => {
    const cleaned = phone.replace(/[\s\-()+]/g, '');
    const hasValidChars = /^[0-9\s\-()+]+$/.test(phone);
    return hasValidChars && cleaned.length >= 10 && cleaned.length <= 15;
  };

  // Validate single Form (for Estimate)
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!requesterName.trim()) newErrors.requesterName = 'Requester name is required.';
    
    if (!requesterEmail.trim()) {
      newErrors.requesterEmail = 'Requester email is required.';
    } else if (!isValidEmail(requesterEmail)) {
      newErrors.requesterEmail = 'Please enter a valid email address.';
    }

    if (!requesterPhone.trim()) {
      newErrors.requesterPhone = 'Requester phone number is required.';
    } else if (!isValidPhone(requesterPhone)) {
      newErrors.requesterPhone = 'Please enter a valid phone number.';
    }

    if (teamLeadEmail.trim() && !isValidEmail(teamLeadEmail)) {
      newErrors.teamLeadEmail = 'Please enter a valid team lead email.';
    }

    if (!puja) newErrors.puja = `Please select which Puja this ${status === 'Estimate' ? 'purchase' : 'payment'} is for.`;
    if (!category) newErrors.category = 'Please select an expense category.';
    if (!purchaser) newErrors.purchaser = 'Please select a purchaser option.';
    
    if (!amount) {
      newErrors.amount = 'Cost is required.';
    } else {
      const parsedAmount = parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        newErrors.amount = 'Cost must be a valid positive number.';
      }
    }

    if (!description.trim()) {
      newErrors.description = 'Please provide a purpose and Puja association details.';
    } else if (description.trim().length < 10) {
      newErrors.description = 'Please write a descriptive explanation (minimum 10 characters).';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate multiple Payment Requests (for Actual mode)
  const validateActualRequests = () => {
    const newErrors: Record<string, string> = {};

    if (!requesterName.trim()) newErrors.requesterName = 'Requester name is required.';
    
    if (!requesterEmail.trim()) {
      newErrors.requesterEmail = 'Requester email is required.';
    } else if (!isValidEmail(requesterEmail)) {
      newErrors.requesterEmail = 'Please enter a valid email address.';
    }

    if (!requesterPhone.trim()) {
      newErrors.requesterPhone = 'Requester phone number is required.';
    } else if (!isValidPhone(requesterPhone)) {
      newErrors.requesterPhone = 'Please enter a valid phone number.';
    }

    if (teamLeadEmail.trim() && !isValidEmail(teamLeadEmail)) {
      newErrors.teamLeadEmail = 'Please enter a valid team lead email.';
    }

    paymentRequests.forEach((req, idx) => {
      if (!req.puja) {
        newErrors[`req-${idx}-puja`] = 'Please select which Puja this payment is for.';
      }
      if (!req.category) {
        newErrors[`req-${idx}-category`] = 'Please select an expense category.';
      }
      if (!req.amount) {
        newErrors[`req-${idx}-amount`] = 'Cost is required.';
      } else {
        const val = parseFloat(req.amount);
        if (isNaN(val) || val <= 0) {
          newErrors[`req-${idx}-amount`] = 'Cost must be a valid positive number.';
        }
      }
      if (!req.payTo) {
        newErrors[`req-${idx}-payTo`] = 'Please select a recipient under Pay To.';
      }
      if (!req.description.trim()) {
        newErrors[`req-${idx}-description`] = 'Please provide a purpose and Puja association details.';
      } else if (req.description.trim().length < 10) {
        newErrors[`req-${idx}-description`] = 'Please write a descriptive explanation (minimum 10 characters).';
      }
      if (!req.files || req.files.length === 0) {
        newErrors[`req-${idx}-file`] = 'At least one supporting document (receipt, invoice, bill) is mandatory.';
      }
    });

    // Validate that total amount of all linked Actual payments to any Estimate does not exceed the Estimate amount
    const estimateTotals: Record<number, number> = {};
    paymentRequests.forEach((req) => {
      if (req.estimateId) {
        const estId = Number(req.estimateId);
        const val = parseFloat(req.amount) || 0;
        estimateTotals[estId] = (estimateTotals[estId] || 0) + val;
      }
    });

    const allItems = GoogleSheetsSimulator.getItems();
    Object.entries(estimateTotals).forEach(([estIdStr, currentSum]) => {
      const estId = Number(estIdStr);
      const estimateItem = allItems.find((item: PurchaseItem) => Number(item.id) === estId && item.status === 'Estimate');
      if (estimateItem) {
        const existingLinkedTotal = getLinkedActualsTotal(estId);
        const totalActuals = existingLinkedTotal + currentSum;
        const maxEstAmount = Number(estimateItem.amount) || 0;
        if (totalActuals - maxEstAmount > 0.005) {
          const errMsg = `Total of linked Actual payments ($${totalActuals.toFixed(2)}) exceeds Estimate #${estId} amount ($${maxEstAmount.toFixed(2)}). Please unlink Actual payments from Estimate #${estId} such that their total is less than or equal to the Estimate amount ($${maxEstAmount.toFixed(2)}) and re-submit.`;
          newErrors.estimateExceeded = errMsg;
          paymentRequests.forEach((req, idx) => {
            if (Number(req.estimateId) === estId) {
              newErrors[`req-${idx}-estimate`] = errMsg;
            }
          });
        }
      }
    });

    if (!payMode) {
      newErrors.payMode = 'Please select a Payment Mode.';
    } else {
      if (payMode.toLowerCase() === 'zelle' && !zelleId.trim()) {
        newErrors.zelleId = 'Zelle ID / Phone / Email is required for Zelle payments.';
      } else if (payMode.toLowerCase() === 'other' && !zelleId.trim()) {
        newErrors.zelleId = 'Payment instructions are required for Other payment mode.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (status === 'Estimate') {
      if (!validateForm()) return;

      const mockFilenameLink = files.length > 0
        ? files.map(f => `https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf?fileName=${encodeURIComponent(f.name)}`).join(', ')
        : '';

      onSubmit({
        requester: requesterName.trim(),
        reqEmail: requesterEmail.trim(),
        reqPhone: requesterPhone.trim(),
        teamLead: teamLeadName.trim(),
        tlEmail: teamLeadEmail.trim(),
        category,
        puja,
        amount: parseFloat(amount),
        purchaser,
        status,
        description: description.trim(),
        filename: mockFilenameLink,
        payTo: '',
        subCategory: ''
      });

      setSubmittedItemId(Math.floor(Date.now() / 1000));
      setSubmittedCount(1);
      setShowSuccessToast(true);
      clearForm();
    } else {
      if (!validateActualRequests()) {
        return;
      }

      // Submit all logged payment requests
      paymentRequests.forEach((req) => {
        const mockFilenameLink = req.files.length > 0
          ? req.files.map(f => `https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf?fileName=${encodeURIComponent(f.name)}`).join(', ')
          : '';

        onSubmit({
          requester: requesterName.trim(),
          reqEmail: requesterEmail.trim(),
          reqPhone: requesterPhone.trim(),
          teamLead: teamLeadName.trim(),
          tlEmail: teamLeadEmail.trim(),
          category: req.category,
          puja: req.puja,
          amount: parseFloat(req.amount),
          purchaser: req.payTo,
          status: 'Actual',
          description: req.description.trim(),
          filename: mockFilenameLink,
          payTo: req.payTo,
          subCategory: req.subCategory,
          estimateId: req.estimateId,
          payMode,
          zelleId
        });
      });

      setSubmittedItemId(Math.floor(Date.now() / 1000));
      setSubmittedCount(paymentRequests.length);
      setShowSuccessToast(true);
      clearForm();
    }

    // Auto dismiss success toast after 8 seconds
    setTimeout(() => {
      setShowSuccessToast(false);
    }, 8000);
  };

  return (
    <div className="space-y-6" id="form-tab-container">
      
      {/* Centered Modal Alert for successful submission */}
      {showSuccessToast && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200"
          id="submission-success-modal"
        >
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-100 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Brand Gradient Bar */}
            <div className="h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 w-full" />
            
            <div className="p-6 space-y-4">
              <div className="text-center space-y-2">
                <div className="mx-auto w-12 h-12 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-display font-bold text-slate-900">Thank You!</h3>
                  <p className="text-xs text-slate-400 font-semibold tracking-wide uppercase">Submission Successful</p>
                </div>
                <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                  {submittedCount > 1 ? (
                    <>
                      Your <strong className="text-slate-900 font-bold">{submittedCount} payment requests</strong> have been recorded successfully. The transaction was logged under batch identifier <strong className="font-mono text-slate-950">#{submittedItemId}</strong>.
                    </>
                  ) : (
                    <>
                      Your request has been recorded with ID <strong className="font-mono text-slate-950">#{submittedItemId}</strong>. The spreadsheet ledger database has been updated.
                    </>
                  )}
                </p>
              </div>

              {/* Simulated Alerts status panel */}
              <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl space-y-2 text-xs text-slate-700">
                <p className="font-bold text-slate-800 flex items-center gap-1">
                  <span>⚡</span>
                  <span>Simulated Communication Log:</span>
                </p>
                <ul className="list-disc pl-5 space-y-1 text-[11px] text-slate-600">
                  <li>Confirmation copy sent to: <span className="font-mono bg-slate-100 px-1 py-0.2 rounded font-bold text-slate-800">{requesterEmail}</span></li>
                  {teamLeadEmail && <li>Notification copy sent to Team Lead: <span className="font-mono bg-slate-100 px-1 py-0.2 rounded font-bold text-slate-800">{teamLeadEmail}</span></li>}
                  <li>Audit duplicates archived in Treasurer and Secretary registers</li>
                  <li>Decision prompt email with dynamic <strong>Approve</strong> / <strong>Reject</strong> buttons routed to the Chairman's inbox</li>
                </ul>
                <div className="pt-2 mt-2 border-t border-slate-200/60 flex items-center gap-1 text-[10px] text-amber-800 font-semibold">
                  <span>👉</span>
                  <span>Click on the <strong className="underline">Apps Script & Sandbox</strong> tab above to view and inspect these emails in the Simulated Inbox!</span>
                </div>
              </div>

              <div className="pt-2">
                <button 
                  onClick={() => setShowSuccessToast(false)}
                  className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-xs hover:shadow-md transition-all active:scale-95 text-center"
                >
                  Create Another Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hero Welcome banner */}
      <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 border border-amber-200 rounded-2xl p-6 relative overflow-hidden shadow-xs">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-10 translate-y-10">
          <Sparkles className="w-64 h-64 text-amber-900" />
        </div>
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            General Purchase Submissions Portal
          </span>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 mt-3">
            {status === 'Estimate' ? 'Submit a New Purchase Request' : 'Submit a Payment Request'}
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
            All Pujas expenditures must be submitted through this central form. Submissions will trigger automated team lead notifications, budget validation, and route directly to the Chairman and Secretary for final executive sign-off.
          </p>
        </div>
      </div>

      {/* Main Submission Form Card */}
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden" id="purchase-request-form">
        
        {/* Form header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-amber-500 rounded-full" />
            <h3 className="text-sm font-semibold text-slate-800 tracking-wide uppercase">
              {status === 'Estimate' ? 'New Purchase Request (Estimate)' : 'Payment Request (Actual)'}
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-medium font-sans">
            * Fields are mandatory
          </span>
        </div>

        {/* Form body */}
        <div className="p-6 space-y-6">
          
          {/* Section 0: Status Type Selection */}
          <div className="space-y-3" id="status-type-selection-container">
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <span>📋</span>
              <span>1. Select Form / Request Status Type</span>
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setStatus('Estimate')}
                className={`flex items-start gap-3.5 p-4 rounded-xl border-2 transition-all ${
                  status === 'Estimate'
                    ? 'border-amber-500 bg-amber-50/40 text-amber-900 ring-2 ring-amber-500/10'
                    : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                }`}
              >
                <div className={`mt-0.5 w-4 h-4 rounded-full border-4 flex items-center justify-center ${
                  status === 'Estimate' ? 'border-amber-600 bg-amber-600' : 'border-slate-300'
                }`} />
                <div className="text-left">
                  <span className="block text-sm font-bold font-sans">Estimate (Provisional Request)</span>
                  <span className="block text-[11px] text-slate-500 mt-1 leading-relaxed">
                    Submit a cost estimate or quote for general budget review. All fields remain original.
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setStatus('Actual')}
                className={`flex items-start gap-3.5 p-4 rounded-xl border-2 transition-all ${
                  status === 'Actual'
                    ? 'border-amber-500 bg-amber-50/40 text-amber-900 ring-2 ring-amber-500/10'
                    : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                }`}
              >
                <div className={`mt-0.5 w-4 h-4 rounded-full border-4 flex items-center justify-center ${
                  status === 'Actual' ? 'border-amber-600 bg-amber-600' : 'border-slate-300'
                }`} />
                <div className="text-left">
                  <span className="block text-sm font-bold font-sans">Actual (Final Receipt / Payment Request)</span>
                  <span className="block text-[11px] text-slate-500 mt-1 leading-relaxed font-sans">
                    Submit a final receipt, invoice, or direct payment request. Supporting documents are mandatory.
                  </span>
                </div>
              </button>
            </div>
          </div>

          <div className="h-px bg-slate-100" />
          
          {/* Section 1: Requester Details */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
              <User className="h-3 w-3" />
              2. Requester Profile & Subcommittee Leads
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Requester Name */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="req-name">
                  Requester Name <span className="text-amber-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    id="req-name"
                    value={requesterName}
                    onChange={(e) => setRequesterName(e.target.value)}
                    placeholder="Enter your full name"
                    className={`w-full pl-9 pr-4 py-2 text-sm bg-white border ${
                      errors.requesterName ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-slate-200 focus:border-amber-500 focus:ring-amber-200'
                    } rounded-lg focus:outline-hidden focus:ring-3 transition-all`}
                  />
                </div>
                {errors.requesterName && (
                  <p className="text-[11px] text-red-500 font-medium">{errors.requesterName}</p>
                )}
              </div>

              {/* Requester Email */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="req-email">
                  Requester Email Address <span className="text-amber-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="email"
                    id="req-email"
                    value={requesterEmail}
                    onChange={(e) => setRequesterEmail(e.target.value)}
                    placeholder="yourname@domain.com"
                    className={`w-full pl-9 pr-4 py-2 text-sm bg-white border ${
                      errors.requesterEmail ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-slate-200 focus:border-amber-500 focus:ring-amber-200'
                    } rounded-lg focus:outline-hidden focus:ring-3 transition-all`}
                  />
                </div>
                {errors.requesterEmail && (
                  <p className="text-[11px] text-red-500 font-medium">{errors.requesterEmail}</p>
                )}
              </div>

              {/* Requester Phone No. */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="req-phone">
                  Requester Phone No. <span className="text-amber-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Phone className="h-4 w-4" />
                  </div>
                  <input
                    type="tel"
                    id="req-phone"
                    value={requesterPhone}
                    onChange={(e) => setRequesterPhone(e.target.value)}
                    placeholder="e.g. 832-555-0199"
                    className={`w-full pl-9 pr-4 py-2 text-sm bg-white border ${
                      errors.requesterPhone ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-slate-200 focus:border-amber-500 focus:ring-amber-200'
                    } rounded-lg focus:outline-hidden focus:ring-3 transition-all`}
                  />
                </div>
                {errors.requesterPhone ? (
                  <p className="text-[11px] text-red-500 font-medium">{errors.requesterPhone}</p>
                ) : (
                  <p className="text-[10px] text-slate-400 font-medium">Primary contact number</p>
                )}
              </div>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 bg-slate-50 p-4 rounded-xl border border-slate-150">
              {/* Team Lead Name */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="tl-name">
                  Team Lead Name <span className="text-[10px] text-slate-400 font-medium">(Optional Routing)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    id="tl-name"
                    value={teamLeadName}
                    onChange={(e) => setTeamLeadName(e.target.value)}
                    placeholder="Enter team lead's name"
                    className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 focus:border-amber-500 focus:ring-amber-200 rounded-lg focus:outline-hidden focus:ring-3 transition-all"
                  />
                </div>
              </div>

              {/* Team Lead Email */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="tl-email">
                  Team Lead Email Address <span className="text-[10px] text-slate-400 font-medium">(Optional Routing)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="email"
                    id="tl-email"
                    value={teamLeadEmail}
                    onChange={(e) => setTeamLeadEmail(e.target.value)}
                    placeholder="teamlead@domain.com"
                    className={`w-full pl-9 pr-4 py-2 text-sm bg-white border ${
                      errors.teamLeadEmail ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-slate-200 focus:border-amber-500 focus:ring-amber-200'
                    } rounded-lg focus:outline-hidden focus:ring-3 transition-all`}
                  />
                </div>
                {errors.teamLeadEmail && (
                  <p className="text-[11px] text-red-500 font-medium">{errors.teamLeadEmail}</p>
                )}
              </div>
            </div>
          </div>

          <div className="h-px bg-slate-100" />

          {/* ======================= MODE A: ESTIMATE MODE ======================= */}
          {status === 'Estimate' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
                  <DollarSign className="h-3 w-3" />
                  3. Estimate Details
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  {/* Puja Dropdown */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700" htmlFor="puja">
                      Associated Puja <span className="text-amber-500">*</span>
                    </label>
                    <select
                      id="puja"
                      value={puja}
                      onChange={(e) => setPuja(e.target.value)}
                      className={`w-full px-3 py-2 text-sm bg-white border ${
                        errors.puja ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-slate-200 focus:border-amber-500 focus:ring-amber-200'
                      } rounded-lg focus:outline-hidden focus:ring-3 transition-all`}
                    >
                      <option value="">-- Choose Puja --</option>
                      {(lookups.pujas || []).map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                    {errors.puja && (
                      <p className="text-[11px] text-red-500 font-medium">{errors.puja}</p>
                    )}
                  </div>

                  {/* Category Dropdown */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700" htmlFor="category">
                      Expense Category <span className="text-amber-500">*</span>
                    </label>
                    <select
                      id="category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className={`w-full px-3 py-2 text-sm bg-white border ${
                        errors.category ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-slate-200 focus:border-amber-500 focus:ring-amber-200'
                      } rounded-lg focus:outline-hidden focus:ring-3 transition-all`}
                    >
                      <option value="">-- Choose Category --</option>
                      {lookups.categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    {errors.category && (
                      <p className="text-[11px] text-red-500 font-medium">{errors.category}</p>
                    )}
                  </div>

                  {/* Cost Input */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700" htmlFor="amount">
                      Estimated Cost (USD) <span className="text-amber-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 font-mono text-sm">
                        $
                      </div>
                      <input
                        type="number"
                        id="amount"
                        step="0.01"
                        min="0"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className={`w-full pl-7 pr-12 py-2 text-sm font-mono bg-white border ${
                          errors.amount ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-slate-200 focus:border-amber-500 focus:ring-amber-200'
                        } rounded-lg focus:outline-hidden focus:ring-3 transition-all`}
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 text-xs font-semibold">
                        USD
                      </div>
                    </div>
                    {errors.amount && (
                      <p className="text-[11px] text-red-500 font-medium">{errors.amount}</p>
                    )}
                  </div>

                  {/* Purchaser Dropdown */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700" htmlFor="purchaser">
                      Purchaser Method <span className="text-amber-500">*</span>
                    </label>
                    <select
                      id="purchaser"
                      value={purchaser}
                      onChange={(e) => setPurchaser(e.target.value)}
                      className={`w-full px-3 py-2 text-sm bg-white border ${
                        errors.purchaser ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-slate-200 focus:border-amber-500 focus:ring-amber-200'
                      } rounded-lg focus:outline-hidden focus:ring-3 transition-all`}
                    >
                      <option value="">-- Choose Purchaser --</option>
                      {lookups.purchasers.map((pur) => (
                        <option key={pur} value={pur}>{pur}</option>
                      ))}
                    </select>
                    {errors.purchaser && (
                      <p className="text-[11px] text-red-500 font-medium">{errors.purchaser}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 items-start mt-4">
                  {/* Description/Purpose Textarea */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700" htmlFor="description">
                      Description / {status === 'Estimate' ? 'Purchase' : 'Payment'} Purpose & Puja Association <span className="text-amber-500">*</span>
                    </label>
                    <textarea
                      id="description"
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={status === 'Estimate' ? "State purpose of purchase, items included, and which Puja it belongs to (e.g. Durga Puja, Lakshmi Puja)." : "State purpose of payment, items or services, and which Puja it belongs to (e.g. Durga Puja, Lakshmi Puja)."}
                      className={`w-full px-3 py-2 text-sm bg-white border ${
                        errors.description ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-slate-200 focus:border-amber-500 focus:ring-amber-200'
                      } rounded-lg focus:outline-hidden focus:ring-3 transition-all resize-y`}
                    />
                    {errors.description ? (
                      <p className="text-[11px] text-red-500 font-medium">{errors.description}</p>
                    ) : (
                      <p className="text-[10px] text-slate-400">Must specifically mention the purpose and specific Puja association.</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="h-px bg-slate-100" />

              {/* Supporting documents - Optional in Estimate mode */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="h-3 w-3" />
                    4. Supporting Documents (Optional for Estimates)
                  </h4>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-semibold uppercase">
                    Optional
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">
                  Accepted formats: PDF, JPG, PNG, DOC (Max 5MB).
                </p>

                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed ${
                    dragActive ? 'border-amber-500 bg-amber-50/50' : 'border-slate-300 hover:border-amber-400 hover:bg-slate-50/50'
                  } rounded-xl p-6 text-center cursor-pointer transition-all duration-150 flex flex-col items-center justify-center`}
                  id="dropzone"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept=".pdf,image/jpeg,image/png,.doc,.docx"
                    className="hidden"
                    multiple
                  />
                  <div className="p-3 bg-amber-50 rounded-full text-amber-600 mb-3 border border-amber-100">
                    <Upload className="h-5 w-5" />
                  </div>
                  <p className="text-xs font-semibold text-slate-700">
                    <span className="text-amber-700 underline">Click to upload</span> or drag & drop files here
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    PDF, JPG, PNG, DOC up to 5MB
                  </p>
                  {errors.file && (
                    <p className="text-[11px] text-red-500 font-medium mt-2">{errors.file}</p>
                  )}
                </div>

                {files.length > 0 && (
                  <div className="space-y-2 mt-3" id="uploaded-files-list">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Attached Files ({files.length})</p>
                    {files.map((f, index) => (
                      <div 
                        key={`${f.name}-${index}`}
                        className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-amber-50 border border-amber-100 text-amber-700 rounded-lg font-mono text-[9px] font-bold uppercase">
                            {f.name.split('.').pop() || 'file'}
                          </div>
                          <div>
                            <h5 className="text-xs font-semibold text-slate-800 line-clamp-1">{f.name}</h5>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              {(f.size / (1024 * 1024)).toFixed(2)} MB • Ready for Google Drive upload
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(index);
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all active:scale-90"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}


          {/* ======================= MODE B: PAYMENT REQUEST (ACTUAL) MODE ======================= */}
          {status === 'Actual' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Upfront Submission count selector */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      3. Submitting Multiple Payments?
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Specify how many payment requests you want to submit right now to batch process them.
                    </p>
                  </div>
                  
                  {/* Digital Badge Counter */}
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleRequestCountChange(num)}
                        className={`w-10 h-10 rounded-lg font-bold text-sm border flex items-center justify-center transition-all ${
                          requestCount === num
                            ? 'bg-amber-600 border-amber-700 text-white shadow-xs scale-105 ring-2 ring-amber-500/20'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dynamic list of payment request forms */}
              <div className="space-y-6">
                {paymentRequests.map((req, idx) => (
                  <div 
                    key={idx}
                    className="border border-slate-200 rounded-xl overflow-hidden shadow-xs bg-white space-y-4 p-5 relative"
                  >
                    {/* Header badge for index */}
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                          Payment Request Detail #{idx + 1}
                        </h5>
                      </div>
                      
                      {req.estimateId && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <Link2 className="w-3 h-3" />
                          Linked to Estimate #{req.estimateId}
                        </span>
                      )}
                    </div>

                    {/* ESTIMATE PULL-UP SEARCH / OPTIONS CONTAINER */}
                    <div className="bg-amber-50/40 border border-amber-200/60 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                          <span>🔗</span>
                          <span>Base this payment on a previously approved Estimate?</span>
                        </span>
                        <span className="text-[9px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded uppercase">
                          Search Feature
                        </span>
                      </div>

                      {!requesterEmail.trim() ? (
                        <div className="text-xs text-amber-800 flex items-start gap-2 bg-white/95 p-3 rounded-lg border border-amber-100">
                          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                          <div>
                            To pull up previous estimates, please fill out your <strong>Requester Email Address</strong> in the Profile section above first.
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {(() => {
                            const matchingEstimates = getApprovedEstimatesForEmail(requesterEmail);
                            
                            if (matchingEstimates.length === 0) {
                              return (
                                <p className="text-xs text-slate-500 bg-white/80 p-3 rounded-lg border border-slate-200">
                                  No approved estimates found for email <span className="font-mono font-semibold text-slate-900">{requesterEmail}</span>. Enter payment details manually below.
                                </p>
                              );
                            }

                            return (
                              <div className="space-y-2.5">
                                <label className="block text-[11px] font-bold text-slate-600" htmlFor={`est-select-${idx}`}>
                                  Select an approved estimate to pre-fill details:
                                </label>
                                <div className="flex flex-col sm:flex-row gap-2">
                                  <select
                                    id={`est-select-${idx}`}
                                    value={req.estimateId || ''}
                                    onChange={(e) => {
                                      const estId = parseInt(e.target.value);
                                      if (estId) {
                                        const est = matchingEstimates.find(x => x.id === estId);
                                        if (est) {
                                          handleLinkEstimate(idx, est);
                                        }
                                      } else {
                                        handleUnlinkEstimate(idx);
                                      }
                                    }}
                                    className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:border-amber-500 transition-all font-sans text-slate-800 font-medium"
                                  >
                                    <option value="">-- Choose from {matchingEstimates.length} Approved Estimates --</option>
                                    {matchingEstimates.map(est => {
                                      const estAmount = Number(est.amount) || 0;
                                      const linkedTotal = getLinkedActualsTotal(est.id);
                                      const availAmount = Math.max(0, estAmount - linkedTotal);
                                      return (
                                        <option key={est.id} value={est.id}>
                                          [#{est.id}] {est.puja} - {est.category} (Est: ${estAmount.toFixed(2)} | Avail: ${availAmount.toFixed(2)})
                                        </option>
                                      );
                                    })}
                                  </select>
                                  {req.estimateId && (
                                    <button
                                      type="button"
                                      onClick={() => handleUnlinkEstimate(idx)}
                                      className="px-3 py-2 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-all"
                                    >
                                      Unlink / Manual
                                    </button>
                                  )}
                                </div>

                                {req.estimateId && (
                                  <div className="bg-emerald-50/70 border border-emerald-200 p-3 rounded-lg text-xs text-emerald-950 animate-in fade-in duration-150">
                                    <p className="font-bold flex items-center gap-1 text-emerald-900">
                                      <span>✅</span>
                                      <span>Linked & Pre-filled</span>
                                    </p>
                                    <p className="text-[11px] text-emerald-800 leading-normal mt-0.5">
                                      Puja, Category, and Description pre-filled. Initial cost set to estimate's amount (<strong>${parseFloat(req.amount).toFixed(2)}</strong>) — you may change it to the actual payment amount below if different.
                                    </p>
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      )}
                    </div>

                    {errors[`req-${idx}-estimate`] && (
                      <div className="bg-red-50 border border-red-200 p-3.5 rounded-xl text-xs text-red-700 font-medium flex items-start gap-2.5 shadow-2xs">
                        <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        <div>{errors[`req-${idx}-estimate`]}</div>
                      </div>
                    )}

                    {/* FIELDS FOR THIS PAYMENT REQUEST ITEM */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      
                      {/* Puja Dropdown */}
                      <div className="space-y-1.5" id={`req-${idx}-puja`}>
                        <label className="block text-xs font-semibold text-slate-700" htmlFor={`puja-${idx}`}>
                          Puja <span className="text-amber-500">*</span>
                        </label>
                        <select
                          id={`puja-${idx}`}
                          value={req.puja}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPaymentRequests(prev => prev.map((item, i) => i === idx ? { ...item, puja: val } : item));
                          }}
                          className={`w-full px-3 py-2 text-sm bg-white border ${
                            errors[`req-${idx}-puja`] ? 'border-red-300 focus:border-red-500' : 'border-slate-200 focus:border-amber-500'
                          } rounded-lg focus:outline-hidden focus:ring-3 focus:ring-amber-200 transition-all`}
                        >
                          <option value="">-- Choose Puja --</option>
                          {(lookups.pujas || []).map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                        {errors[`req-${idx}-puja`] && (
                          <p className="text-[11px] text-red-500 font-medium">{errors[`req-${idx}-puja`]}</p>
                        )}
                      </div>

                      {/* Category Dropdown */}
                      <div className="space-y-1.5" id={`req-${idx}-category`}>
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-semibold text-slate-700" htmlFor={`category-${idx}`}>
                            Category <span className="text-amber-500">*</span>
                          </label>
                          {req.estimateId && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 font-semibold border border-amber-200 uppercase tracking-wider">
                              Locked to Estimate
                            </span>
                          )}
                        </div>
                        <select
                          id={`category-${idx}`}
                          value={req.category}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPaymentRequests(prev => prev.map((item, i) => i === idx ? { ...item, category: val, subCategory: '' } : item));
                          }}
                          disabled={!!req.estimateId}
                          className={`w-full px-3 py-2 text-sm bg-white border ${
                            errors[`req-${idx}-category`] ? 'border-red-300 focus:border-red-500' : 'border-slate-200 focus:border-amber-500'
                          } rounded-lg focus:outline-hidden focus:ring-3 focus:ring-amber-200 transition-all disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed`}
                        >
                          <option value="">-- Choose Category --</option>
                          {lookups.categories.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                        {errors[`req-${idx}-category`] && (
                          <p className="text-[11px] text-red-500 font-medium">{errors[`req-${idx}-category`]}</p>
                        )}
                      </div>

                      {/* Expense Sub-Category Dropdown */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700" htmlFor={`sub-category-${idx}`}>
                          Sub-Category <span className="text-amber-500">*</span>
                        </label>
                        <select
                          id={`sub-category-${idx}`}
                          value={req.subCategory}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPaymentRequests(prev => prev.map((item, i) => i === idx ? { ...item, subCategory: val } : item));
                          }}
                          disabled={!req.category}
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:border-amber-500 transition-all disabled:opacity-50 disabled:bg-slate-50"
                        >
                          <option value="">-- Choose Sub-Category --</option>
                          {req.category && lookups.catSubcats && lookups.catSubcats[req.category] ? (
                            lookups.catSubcats[req.category].map((sub) => (
                              <option key={sub} value={sub}>{sub}</option>
                            ))
                          ) : (
                            req.category && (
                              <option value="" disabled>No subcategories found</option>
                            )
                          )}
                        </select>
                      </div>

                      {/* Pay To Dropdown */}
                      <div className="space-y-1.5" id={`req-${idx}-payTo`}>
                        <label className="block text-xs font-semibold text-slate-700" htmlFor={`pay-to-${idx}`}>
                          Pay To <span className="text-amber-500">*</span>
                        </label>
                        <select
                          id={`pay-to-${idx}`}
                          value={req.payTo}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPaymentRequests(prev => prev.map((item, i) => i === idx ? { ...item, payTo: val } : item));
                          }}
                          className={`w-full px-3 py-2 text-sm bg-white border ${
                            errors[`req-${idx}-payTo`] ? 'border-red-300 focus:border-red-500' : 'border-slate-200 focus:border-amber-500'
                          } rounded-lg focus:outline-hidden focus:ring-3 focus:ring-amber-200 transition-all`}
                        >
                          <option value="">-- Choose Pay To --</option>
                          {(lookups.payTos || []).map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                        {errors[`req-${idx}-payTo`] && (
                          <p className="text-[11px] text-red-500 font-medium">{errors[`req-${idx}-payTo`]}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      {/* Actual Cost Input */}
                      <div className="space-y-1.5 sm:col-span-1" id={`req-${idx}-amount`}>
                        <label className="block text-xs font-semibold text-slate-700" htmlFor={`amount-${idx}`}>
                          Actual Cost (USD) <span className="text-amber-500">*</span>
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 font-mono text-sm">
                            $
                          </div>
                          <input
                            type="number"
                            id={`amount-${idx}`}
                            step="0.01"
                            min="0"
                            value={req.amount}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPaymentRequests(prev => prev.map((item, i) => i === idx ? { ...item, amount: val } : item));
                            }}
                            placeholder="0.00"
                            className={`w-full pl-7 pr-12 py-2 text-sm font-mono bg-white border ${
                              errors[`req-${idx}-amount`] ? 'border-red-300 focus:border-red-500' : 'border-slate-200 focus:border-amber-500'
                            } rounded-lg focus:outline-hidden focus:ring-3 focus:ring-amber-200 transition-all`}
                          />
                          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 text-xs font-semibold">
                            USD
                          </div>
                        </div>
                        {errors[`req-${idx}-amount`] && (
                          <p className="text-[11px] text-red-500 font-medium">{errors[`req-${idx}-amount`]}</p>
                        )}
                      </div>

                      {/* Description Textarea */}
                      <div className="space-y-1.5 sm:col-span-3" id={`req-${idx}-description`}>
                        <label className="block text-xs font-semibold text-slate-700" htmlFor={`description-${idx}`}>
                          Description / Item Purpose <span className="text-amber-500">*</span>
                        </label>
                        <textarea
                          id={`description-${idx}`}
                          rows={2}
                          value={req.description}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPaymentRequests(prev => prev.map((item, i) => i === idx ? { ...item, description: val } : item));
                          }}
                          placeholder="State precise reason for payment, items purchased, and details about the vendor."
                          className={`w-full px-3 py-2 text-sm bg-white border ${
                            errors[`req-${idx}-description`] ? 'border-red-300 focus:border-red-500' : 'border-slate-200 focus:border-amber-500'
                          } rounded-lg focus:outline-hidden focus:ring-3 focus:ring-amber-200 transition-all resize-y`}
                        />
                        {errors[`req-${idx}-description`] && (
                          <p className="text-[11px] text-red-500 font-medium">{errors[`req-${idx}-description`]}</p>
                        )}
                      </div>
                    </div>

                    {/* File Upload zone - MANDATORY FOR ACTUAL */}
                    <div className="space-y-2 pt-1" id={`req-${idx}-file`}>
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-bold text-slate-700">
                          Upload Supporting Receipt / Invoice <span className="text-amber-500">*</span>
                        </label>
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold uppercase tracking-wider">
                          Mandatory
                        </span>
                      </div>
                      
                      <div
                        onDragEnter={(e) => handleDrag(e)}
                        onDragOver={(e) => handleDrag(e)}
                        onDragLeave={(e) => handleDrag(e)}
                        onDrop={(e) => handleDropForIndex(idx, e)}
                        onClick={() => {
                          document.getElementById(`file-input-${idx}`)?.click();
                        }}
                        className={`border-2 border-dashed rounded-xl p-4.5 text-center cursor-pointer transition-all duration-150 flex flex-col items-center justify-center ${
                          errors[`req-${idx}-file`] 
                            ? 'border-red-300 bg-red-50/10 hover:border-red-400' 
                            : 'border-slate-250 hover:border-amber-400 hover:bg-slate-50/50'
                        }`}
                      >
                        <input
                          type="file"
                          id={`file-input-${idx}`}
                          onChange={(e) => {
                            if (e.target.files && e.target.files.length > 0) {
                              handleFilesForIndex(idx, e.target.files);
                            }
                          }}
                          accept=".pdf,image/jpeg,image/png,.doc,.docx"
                          className="hidden"
                          multiple
                        />
                        
                        <div className="p-2 bg-amber-50 rounded-full text-amber-600 mb-2 border border-amber-100">
                          <Upload className="h-4.5 w-4.5" />
                        </div>
                        
                        <p className="text-xs font-semibold text-slate-700">
                          <span className="text-amber-700 underline">Click to upload</span> or drag & drop files here
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          PDF, JPG, PNG, DOC up to 5MB (At least 1 file required)
                        </p>
                        
                        {errors[`req-${idx}-file`] && (
                          <p className="text-[11px] text-red-500 font-medium mt-2">{errors[`req-${idx}-file`]}</p>
                        )}
                      </div>

                      {/* Render files for this specific index */}
                      {req.files && req.files.length > 0 && (
                        <div className="space-y-1.5 mt-2.5">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Attached Supporting Docs ({req.files.length})</p>
                          {req.files.map((f, fileIdx) => (
                            <div 
                              key={`${f.name}-${fileIdx}`}
                              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between text-xs"
                            >
                              <div className="flex items-center gap-2">
                                <div className="px-1.5 py-0.5 bg-amber-50 border border-amber-100 text-amber-700 rounded text-[9px] font-bold uppercase">
                                  {f.name.split('.').pop() || 'file'}
                                </div>
                                <span className="font-medium text-slate-700 line-clamp-1 max-w-[180px] sm:max-w-xs">{f.name}</span>
                                <span className="text-[10px] text-slate-400 font-mono">({(f.size / (1024 * 1024)).toFixed(2)} MB)</span>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeFileForIndex(idx, fileIdx);
                                }}
                                className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-all"
                                title="Remove file"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Payment Mode Selection */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-xs" id="payment-mode-section">
                <div className="border-b border-slate-100 pb-3">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    4. Choose Payment Mode
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Select how the reimbursement or direct payment should be dispatched. This will apply to all payment request details above.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700" htmlFor="payment-mode-select">
                      Payment Mode <span className="text-amber-500">*</span>
                    </label>
                    <select
                      id="payment-mode-select"
                      value={payMode}
                      onChange={(e) => {
                        setPayMode(e.target.value);
                        setZelleId('');
                      }}
                      className={`w-full px-3 py-2 text-xs bg-white border ${
                        errors.payMode ? 'border-red-300 focus:border-red-500' : 'border-slate-200 focus:border-amber-500'
                      } rounded-lg focus:outline-hidden transition-all text-slate-800 font-medium`}
                    >
                      <option value="">-- Select Payment Mode --</option>
                      {(lookups.payModes || ["Zelle", "Check", "Cash", "Bank Transfer", "HDBS Autopay (No Manual Payment Reqd.)", "Other"]).map((mode) => (
                        <option key={mode} value={mode}>
                          {mode}
                        </option>
                      ))}
                    </select>
                    {errors.payMode && (
                      <p className="text-[11px] text-red-500 font-medium">{errors.payMode}</p>
                    )}
                  </div>

                  {/* Zelle ID / Instructions Input */}
                  {payMode && (payMode.toLowerCase() === 'zelle' || payMode.toLowerCase() === 'other') && (
                    <div className="space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-150">
                      <label className="block text-xs font-semibold text-slate-700" htmlFor="payment-mode-details">
                        {payMode.toLowerCase() === 'zelle' ? 'Zelle ID (Email / Phone / Name) *' : 'Payment Instructions *'}
                      </label>
                      <input
                        type="text"
                        id="payment-mode-details"
                        value={zelleId}
                        onChange={(e) => setZelleId(e.target.value)}
                        placeholder={
                          payMode.toLowerCase() === 'zelle' 
                            ? 'e.g. treasurer@durgabari.org or (832) 555-0199' 
                            : 'e.g. Mail check to 123 Main St, Houston TX, or Bank Routing & Acct'
                        }
                        className={`w-full px-3 py-2 text-xs bg-white border ${
                          errors.zelleId ? 'border-red-300 focus:border-red-500' : 'border-slate-200 focus:border-amber-500'
                        } rounded-lg focus:outline-hidden transition-all text-slate-800`}
                      />
                      {errors.zelleId && (
                        <p className="text-[11px] text-red-500 font-medium">{errors.zelleId}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {errors.estimateExceeded && (
            <div className="mx-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 shadow-sm animate-in fade-in duration-150">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="text-xs text-red-800 space-y-1">
                <p className="font-bold">Cannot submit: Estimate amount exceeded</p>
                <p className="leading-relaxed">{errors.estimateExceeded}</p>
              </div>
            </div>
          )}

        </div>

        {/* Form actions footer */}
        <div className="px-6 py-4.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
          <button
            type="button"
            onClick={clearForm}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200 border border-slate-300 rounded-lg transition-all active:scale-95 text-center"
          >
            Clear Form
          </button>
          
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 border border-amber-700 rounded-lg shadow-sm hover:shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
          >
            <Send className="h-3.5 w-3.5" />
            {status === 'Estimate' ? 'Submit Purchase Request' : `Submit ${requestCount} Payment Request${requestCount > 1 ? 's' : ''}`}
          </button>
        </div>

      </form>

    </div>
  );

  function handleDropForIndex(index: number, e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesForIndex(index, e.dataTransfer.files);
    }
  }
}
