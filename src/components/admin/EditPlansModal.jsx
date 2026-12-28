// import React from "react";

// export default function EditPlanModal({
//   formData,
//   handleChange,
//   handleUpdate,
//   setIsOpen,
// }){
//   return (
//     <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[999] p-5 overflow-y-auto">
//       <div className="bg-white w-[400px] max-w-[90%] max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl p-6 animate-[fadeIn_0.3s_ease]">
//         <h3 className="text-center text-xl font-semibold mb-5">Edit Plan</h3>
//         <form onSubmit={handleUpdate} className="space-y-4">
//           {Object.keys(formData)
//             .filter(
//               (key) =>
//                 key !== "created_at" && key !== "updated_at" && key !== "id"
//             )
//             .map((key) => (
//               <div key={key} className="flex flex-col">
//                 <label
//                   htmlFor={key}
//                   className="text-sm font-semibold text-gray-700 mb-1 capitalize"
//                 >
//                   {key.replaceAll("_", " ")}
//                 </label>

//                 {/* 🔹 Type Field */}
//                 {key === "type" ? (
//                   <select
//                     name="type"
//                     id={key}
//                     value={formData[key]}
//                     onChange={handleChange}
//                     required
//                     className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-400"
//                   >
//                     <option value="">Select</option>
//                     <option value="Free">Free</option>
//                     <option value="Basic">Basic</option>
//                     <option value="Advance">Advance</option>
//                     <option value="Pro">Pro</option>
//                   </select>
//                 ) : key === "description" ? (
//                   // 🔹 Description → textarea
//                   <textarea
//                     name={key}
//                     id={key}
//                     value={formData[key] || ""}
//                     onChange={handleChange}
//                     rows="4"
//                     required
//                     className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-400 resize-none"
//                   ></textarea>
//                 ) : key === "name" ? (
//                   // 🔹 Name → text
//                   <input
//                     type="text"
//                     name={key}
//                     id={key}
//                     value={formData[key]}
//                     onChange={handleChange}
//                     required
//                     className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-400"
//                   />
//                 ) : (
//                   // 🔹 Everything else → number
//                   <input
//                     type="number"
//                     name={key}
//                     id={key}
//                     value={formData[key]}
//                     onChange={handleChange}
//                     required
//                     className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-400"
//                   />
//                 )}
//               </div>
//             ))}

//           <div className="flex justify-between gap-4 mt-6">
//             <button
//               type="submit"
//               className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2 font-medium transition shadow"
//             >
//               Update
//             </button>

//             <button
//               type="button"
//               onClick={() => setIsOpen(false)}
//               className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-lg py-2 font-medium transition shadow"
//             >
//               Cancel
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

import MessagingPermissionsControl from "./MessagingPermissionsControl";

const AVAILABLE_FEATURES = [
  { key: "dashboard", label: "Dashboard Access" },
  { key: "profile", label: "View Profiles" },
  { key: "message", label: "Direct Messaging" },
  { key: "basic_search", label: "Basic Search" },
  { key: "advance_search", label: "Advanced Search" },
  { key: "edit_profile", label: "Edit Profile" },
  { key: "my_matches", label: "My Matches" },
  { key: "ai_suggestion", label: "AI Suggestions" },
  { key: "near_me", label: "Near Me Search" },
  { key: "browse_members", label: "Browse Members" },
  { key: "ai_agent", label: "AI Agent Settings" },
];

export default function EditPlanModal({
  formData,
  handleChange,
  handleUpdate,
  setIsOpen,
}) {
  const hiddenFields = ["id", "created_at", "updated_at","is_active", "allowed_features", "messaging_permissions"];

  console.log(formData);

  const handleFeatureToggle = (featureKey, isChecked) => {
    const updatedFeatures = {
      ...(formData.allowed_features || {}),
      [featureKey]: isChecked
    };
    handleChange({
      target: {
        name: "allowed_features",
        value: updatedFeatures
      }
    });
  };

  const renderField = (key) => {
    const value = formData[key] ?? "";

    switch (key) {
      case "name":
        return (
          <input
            type="text"
            name={key}
            value={value}
            onChange={handleChange}
            required
            className="input"
          />
        );

      case "description":
         return (
          <input
            type="text"
            name={key}
            value={value}
            onChange={handleChange}
            required
            className="input"
          />
        );

      case "billing_info":
        return (
          <input
            name={key}
            value={value}
            onChange={handleChange}
            required
            className="input"
          />
        );

      case "price":
      case "duration":
        return (
          <input
            type="number"
            name={key}
            value={value}
            onChange={handleChange}
            required
            className="input"
          />
        );

      case "type":
        return (
          <select
            name={key}
            value={value}
            onChange={handleChange}
            required
            className="input"
          >
            <option value="">Select</option>
            <option value="Free">Free</option>
            <option value="Basic">Basic</option>
            <option value="Advance">Advance</option>
            <option value="Pro">Pro</option>
          </select>
        );

      // case "isActive":
      //   return (
      //     <select
      //       name={key}
      //       value={(value)}
      //       onChange={(e) =>
      //         handleChange({
      //           target: {
      //             name: key,
      //             value: e.target.value == "0" ? 0 : 1, // 🔥 string → boolean
      //           },
      //         })
      //       }
      //       className="input"
      //     >
      //       <option value="true">Active</option>
      //       <option value="false">Inactive</option>
      //     </select>
      //   );

      default:
       // if (key != "is_active") {
          return (
            <input
              type="number"
              name={key}
              value={value}
              onChange={handleChange}
              className="input"
            />
          );
       // }
    }
  };

  return (
    <div className="fixed inset-0 overflow-auto bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-[999] p-5">
      <div
        className="
          bg-white
          w-full
          max-w-[420px]
          rounded-2xl
          shadow-2xl
          p-6
          my-6
          max-h-[90vh]
          overflow-y-auto
          border border-slate-100/80
          animate-fade-in
        "
      >
        <div className="text-center mb-6 pb-4 border-b border-slate-100">
          <h3 className="text-base font-black text-slate-800 tracking-tight">Edit Plan</h3>
          <p className="text-xs text-slate-400 font-semibold mt-0.5">Modify pricing limits and configuration parameters</p>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4.5">
          {Object.keys(formData)
            .filter(
              (key) => !hiddenFields.includes(key) && formData[key] !== -1,
            )
            .map((key) => (
              <div key={key} className="flex flex-col">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                  {key.replaceAll("_", " ")}
                </label>
                {renderField(key)}
              </div>
            ))}

          {/* Dynamic Allowed Features Checkboxes */}
          <div className="border-t border-slate-100 pt-4 mt-2">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
              🛡️ Feature Access Guards
            </label>
            <div className="grid grid-cols-1 gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200/50 max-h-[180px] overflow-y-auto">
              {AVAILABLE_FEATURES.map((feat) => (
                <label key={feat.key} className="flex items-center gap-3 cursor-pointer p-1.5 hover:bg-slate-100/50 rounded-lg transition-colors">
                  <input
                    type="checkbox"
                    checked={!!formData.allowed_features?.[feat.key]}
                    onChange={(e) => handleFeatureToggle(feat.key, e.target.checked)}
                    className="rounded text-[#002060] focus:ring-[#002060] h-4 w-4 border-slate-300"
                  />
                  <span className="text-xs font-semibold text-slate-700">{feat.label}</span>
                </label>
              ))}
            </div>
          </div>

          <MessagingPermissionsControl
            compact
            value={formData.messaging_permissions}
            onChange={(next) =>
              handleChange({
                target: {
                  name: "messaging_permissions",
                  value: next,
                },
              })
            }
          />

          <div className="flex gap-4 mt-6 pt-4 border-t border-slate-100">
            <button
              type="submit"
              className="flex-1 bg-[#002060] hover:bg-[#001740] text-white rounded-xl py-2.5 font-bold text-xs uppercase tracking-wider transition-all duration-150"
            >
              Update
            </button>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex-1 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl py-2.5 font-bold text-xs uppercase tracking-wider transition-all duration-150"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .input {
          width: 100%;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 10px 16px;
          background-color: #f8fafc;
          outline: none;
          font-size: 13px;
          font-weight: 600;
          color: #1e293b;
          transition: all 0.15s ease-in-out;
        }
        .input:focus {
          background-color: #fff;
          border-color: transparent;
          box-shadow: 0 0 0 2px #002060;
        }
      `}</style>
    </div>
  );
}
