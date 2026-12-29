import { useEffect, useState } from "react";
import { adminAPI } from "../services/adminApi";
import { toast } from "react-toastify";

const DEFAULT_CURRENCIES = [
  { code: "gbp", label: "GBP (£) — British Pound" },
  { code: "usd", label: "USD ($) — US Dollar" },
  { code: "eur", label: "EUR (€) — Euro" },
  { code: "inr", label: "INR (₹) — Indian Rupee" },
  { code: "cad", label: "CAD (C$) — Canadian Dollar" },
  { code: "aud", label: "AUD (A$) — Australian Dollar" },
];

const FALLBACK_CONFIG = {
  currency: "gbp",
  allow_promotion_codes: true,
  automatic_tax: false,
  invoice_creation: false,
  phone_number_collection: false,
  terms_of_service_consent: false,
  billing_address_collection: "",
  payment_method_configuration: "",
  customer_portal_url: "https://billing.stripe.com/p/login/5kQ9AVd8qe1lgsmfSQ0Jq00",
};

const TOGGLE_ITEMS = [
  {
    key: "allow_promotion_codes",
    label: "Promo Codes & Coupons",
    desc: "Display an 'Add promotion code' box on Stripe Checkout for coupons created in your Stripe Dashboard.",
    icon: "fa-solid fa-ticket",
  },
  {
    key: "automatic_tax",
    label: "Automatic Tax / UK VAT",
    desc: "Automatically calculate and collect VAT/sales tax at checkout based on customer location.",
    warning: "Requires Stripe Tax & a business origin address enabled in your Stripe Dashboard first.",
    icon: "fa-solid fa-receipt",
  },
  {
    key: "invoice_creation",
    label: "PDF Invoices",
    desc: "Automatically generate a downloadable Stripe PDF invoice after each successful one-time payment.",
    icon: "fa-solid fa-file-invoice-dollar",
  },
  {
    key: "phone_number_collection",
    label: "Collect Phone Number",
    desc: "Ask the customer to enter a phone number during Stripe Checkout.",
    icon: "fa-solid fa-mobile-screen",
  },
  {
    key: "terms_of_service_consent",
    label: "Terms of Service Checkbox",
    desc: "Require customers to accept Terms of Service on the Stripe payment screen before paying.",
    warning: "Requires a Terms of Service URL configured in Stripe Dashboard → Branding / Checkout settings.",
    icon: "fa-solid fa-file-signature",
  },
];

const StripeConfigSection = () => {
  const [config, setConfig] = useState(FALLBACK_CONFIG);
  const [defaults, setDefaults] = useState(FALLBACK_CONFIG);
  const [currencies, setCurrencies] = useState(DEFAULT_CURRENCIES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadConfig = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getStripeConfig();
      if (res.data?.config) {
        setConfig(res.data.config);
      }
      if (res.data?.defaults) {
        setDefaults(res.data.defaults);
      }
      if (Array.isArray(res.data?.meta?.currencies) && res.data.meta.currencies.length > 0) {
        setCurrencies(res.data.meta.currencies);
      }
    } catch (err) {
      console.error("Failed to load Stripe settings:", err);
      toast.error("Failed to load Stripe payment settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const handleSave = async () => {
    const pmc = (config.payment_method_configuration || "").trim();
    if (pmc && !/^pmc_[A-Za-z0-9_]+$/.test(pmc)) {
      toast.error("Payment Method Config ID must be blank or start with 'pmc_'");
      return;
    }

    const portalUrl = (config.customer_portal_url || "").trim();
    if (portalUrl) {
      try {
        const parsed = new URL(portalUrl);
        if (parsed.protocol !== "https:") {
          toast.error("Customer Portal URL must start with https://");
          return;
        }
      } catch {
        toast.error("Customer Portal URL must be a valid https:// URL or left blank");
        return;
      }
    }

    try {
      setSaving(true);
      const res = await adminAPI.updateStripeConfig({
        ...config,
        payment_method_configuration: pmc,
        customer_portal_url: portalUrl,
      });
      if (res.data?.config) {
        setConfig(res.data.config);
      }
      toast.success("Stripe payment settings saved");
    } catch (err) {
      console.error("Failed to save Stripe settings:", err);
      toast.error(err.response?.data?.message || "Failed to save Stripe payment settings");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setConfig(JSON.parse(JSON.stringify(defaults)));
  };

  if (loading) {
    return (
      <div className="mt-10 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs animate-pulse space-y-4">
        <div className="h-5 bg-slate-200 rounded w-1/3"></div>
        <div className="h-24 bg-slate-100 rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="mt-10 pt-8 border-t border-slate-200/70 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-800 flex items-center gap-2">
            <i className="fa-brands fa-stripe text-[#635BFF] text-2xl"></i>
            Stripe Payment & Checkout Add-Ons
          </h2>
          <p className="text-slate-400 text-xs mt-1">
            Control Stripe Hosted Checkout currency, promo codes, tax, invoicing, and customer fields directly from here
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer disabled:opacity-50"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 bg-[#002060] hover:bg-[#00184a] text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer disabled:opacity-50 flex items-center gap-2"
          >
            {saving ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Saving...
              </>
            ) : (
              <>
                <i className="fa-solid fa-floppy-disk"></i>
                Save Payment Settings
              </>
            )}
          </button>
        </div>
      </div>

      {/* Info Notice: Payment Methods managed dynamically in Stripe Dashboard */}
      <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-4 flex items-start gap-3">
        <i className="fa-solid fa-circle-info text-[#002060] mt-0.5 text-sm"></i>
        <p className="text-[11px] text-slate-600 leading-relaxed">
          <strong className="text-slate-800">Dynamic Payment Methods Active:</strong>{" "}
          Payment methods (Cards, Apple Pay, Google Pay, Link, Klarna, Revolut Pay, PayPal) are never restricted in code and automatically follow your{" "}
          <strong className="text-slate-800">Stripe Dashboard → Settings → Payment methods</strong> configuration.
        </p>
      </div>

      {/* Currency, Billing Address, Payment Method Configuration ID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-2.5">
          <label className="block text-xs font-bold text-slate-800">
            Checkout Currency
          </label>
          <select
            value={config.currency}
            onChange={(e) => setConfig((prev) => ({ ...prev, currency: e.target.value }))}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-slate-300 cursor-pointer"
          >
            {currencies.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Currency sent to Stripe Checkout. Stripe displays local payment methods matching this currency.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-2.5">
          <label className="block text-xs font-bold text-slate-800">
            Billing Address Collection
          </label>
          <select
            value={config.billing_address_collection}
            onChange={(e) =>
              setConfig((prev) => ({ ...prev, billing_address_collection: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-slate-300 cursor-pointer"
          >
            <option value="">Stripe Default</option>
            <option value="auto">Auto (only when required)</option>
            <option value="required">Always Required</option>
          </select>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Choose whether Stripe asks for the customer&apos;s full billing address during checkout.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-2.5">
          <label className="block text-xs font-bold text-slate-800">
            Payment Method Config ID (Optional)
          </label>
          <input
            type="text"
            placeholder="Leave blank for Stripe Default"
            value={config.payment_method_configuration}
            onChange={(e) =>
              setConfig((prev) => ({ ...prev, payment_method_configuration: e.target.value }))
            }
            className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-slate-300"
          />
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Optional <code className="text-slate-600">pmc_...</code> ID if overriding your Stripe Dashboard default payment config.
          </p>
        </div>
      </div>

      {/* Customer Portal URL */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-2.5">
        <label className="block text-xs font-bold text-slate-800">
          Stripe Customer Portal Login URL (Optional)
        </label>
        <input
          type="url"
          placeholder="https://billing.stripe.com/p/login/..."
          value={config.customer_portal_url ?? ""}
          onChange={(e) =>
            setConfig((prev) => ({ ...prev, customer_portal_url: e.target.value }))
          }
          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-slate-300"
        />
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Users see a &quot;View Invoices on Stripe&quot; button in Subscription Settings pointing here. Leave blank to hide the button.
        </p>
      </div>

      {/* Add-On Feature Toggles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {TOGGLE_ITEMS.map((item) => {
          const enabled = Boolean(config[item.key]);
          return (
            <div
              key={item.key}
              className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between hover:border-slate-200 transition duration-200"
            >
              <div className="flex gap-4 items-start mb-4">
                <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center text-sm shrink-0 border border-slate-100/50">
                  <i className={item.icon}></i>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800">{item.label}</h3>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
                  {item.warning && (
                    <p className="text-[10px] text-amber-600 font-medium mt-1.5 flex items-start gap-1">
                      <i className="fa-solid fa-triangle-exclamation mt-0.5 shrink-0"></i>
                      <span>{item.warning}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-50 mt-2">
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider ${
                    enabled ? "text-pink-600" : "text-slate-400"
                  }`}
                >
                  {enabled ? "Enabled" : "Disabled"}
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={enabled}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    disabled={saving}
                  />
                  <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:bg-[#FF2A6D] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                </label>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StripeConfigSection;

