import React from "react";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { WorkspaceBrandingFormExtendedProps } from "../../types";
import { WORKSPACE_SETTINGS_TEXTS } from "../../constants/uiTexts";

export const WorkspaceBrandingForm: React.FC<WorkspaceBrandingFormExtendedProps> = ({
  orgData,
  savingOrg,
  handleOrgChange,
  handleUpdateOrg,
  dynamicDescription,
}) => {
  return (
    <form
      onSubmit={handleUpdateOrg}
      className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {WORKSPACE_SETTINGS_TEXTS.BRANDING_TITLE}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {dynamicDescription || WORKSPACE_SETTINGS_TEXTS.BRANDING_DESC}
          </p>
        </div>
        <Button type="submit" loading={savingOrg} size="sm" className="self-start sm:self-auto">
          {WORKSPACE_SETTINGS_TEXTS.BTN_SAVE_CHANGES}
        </Button>
      </div>

      <div className="p-6 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Input
            label={WORKSPACE_SETTINGS_TEXTS.LABEL_WORKSPACE_NAME}
            type="text"
            name="name"
            value={orgData.name}
            onChange={handleOrgChange}
            placeholder={WORKSPACE_SETTINGS_TEXTS.PLACEHOLDER_WORKSPACE_NAME}
            required
          />
          <div className="hidden lg:block" />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            {WORKSPACE_SETTINGS_TEXTS.LABEL_DESCRIPTION}
          </label>
          <textarea
            name="description"
            value={orgData.description}
            onChange={handleOrgChange}
            rows={3}
            className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800/60 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-colors text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            placeholder={WORKSPACE_SETTINGS_TEXTS.PLACEHOLDER_DESCRIPTION}
          />
        </div>
      </div>
    </form>
  );
};
