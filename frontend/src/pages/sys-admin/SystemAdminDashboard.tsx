import React, { useMemo, useState } from "react";
import {
  ShieldAlert,
  Plus,
  Building,
  CheckCircle2,
  Users,
  Layers,
} from "lucide-react";
import { SystemAdminDashboardProps } from "../../types";
import {
  ADD_BUTTON,
  HEADER,
  LABEL_CLASS,
  VALUE_CLASS,
} from "../../assets/dummy";

// Sub-components
import { SysAdminHeader } from "./components/SysAdminHeader";
import { SysAdminSidebar, SysAdminTab } from "./components/SysAdminSidebar";
import { SysAdminPlansView } from "./components/SysAdminPlansView";
import { SysAdminPaymentsView } from "./components/SysAdminPaymentsView";
import { OrgListTable } from "./components/OrgListTable";
import { OnboardOrgModal } from "./components/OnboardOrgModal";
import { EditOrgModal } from "./components/EditOrgModal";
import { DeactivateOrgModal } from "./components/DeactivateOrgModal";
import { DeleteOrgModal } from "./components/DeleteOrgModal";
import { ResetPasswordModal } from "./components/ResetPasswordModal";
import { TenantDetailModal } from "./components/TenantDetailModal";
import { ConfirmationModal } from "../../components/ui/ConfirmationModal";
import { useSystemAdmin } from "./hooks/useSystemAdmin";
import { ORG_MODALS_TEXTS } from "../../constants/billingTexts";

const SystemAdminDashboard: React.FC<SystemAdminDashboardProps> = ({ onLogout, user }) => {
  const {
    organizations,
    systemMetrics,
    loading,
    showOnboardModal,
    setShowOnboardModal,
    newOrg,
    setNewOrg,
    onboardedResult,
    setOnboardedResult,
    copied,
    editingOrg,
    setEditingOrg,
    editForm,
    setEditForm,
    deactivatingOrg,
    setDeactivatingOrg,
    deactivateRemark,
    setDeactivateRemark,
    inspectingOrg,
    setInspectingOrg,
    resetPasswordOrg,
    setResetPasswordOrg,
    resetResult,
    setResetResult,
    resettingPassword,
    copiedReset,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    currentPage,
    setCurrentPage,
    totalPages,
    totalCount,
    tableLoading,
    onboarding,
    updating,
    togglingStatus,
    handleOnboardSubmit,
    handleEditClick,
    handleUpdate,
    handleToggleActive,
    restoringOrg,
    setRestoringOrg,
    handleRestoreOrgConfirm,
    submitDeactivation,
    handleDelete,
    deletingOrg,
    setDeletingOrg,
    deleting,
    handleDeleteConfirm,
    handleCopyPassword,
    handleResetPassword,
    handleResetPasswordConfirm,
    handleCopyResetPassword,
    exportOrganizationsCSV,
  } = useSystemAdmin();

  // Super Admin Navigation Tab State
  const [activeTab, setActiveTab] = useState<SysAdminTab>("organizations");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const stats = useMemo(() => {
    const total = systemMetrics?.totalOrganizations ?? organizations.length;
    const active = systemMetrics?.activeOrganizations ?? organizations.filter((o) => o.isActive).length;
    const inactive = systemMetrics?.inactiveOrganizations ?? (total - active);
    const totalMembers =
      systemMetrics?.totalPlatformUsers !== undefined
        ? systemMetrics.totalPlatformUsers
        : organizations.reduce((acc, o) => acc + (o.memberCount || 0), 0);
    const totalTasks =
      systemMetrics?.totalPlatformTasks !== undefined
        ? systemMetrics.totalPlatformTasks
        : organizations.reduce(
            (acc, o) => acc + (o.taskCount || o.taskCounter || 0),
            0
          );

    return { total, active, inactive, totalMembers, totalTasks };
  }, [organizations, systemMetrics]);

  if (loading) {
    return (
      <div className="h-screen h-[100dvh] bg-gray-50 dark:bg-gray-950 flex flex-col overflow-hidden">
        <SysAdminHeader user={user} onLogout={onLogout} />
        <div className="flex-1 flex overflow-hidden min-h-0 animate-pulse select-none">
          {/* Sidebar skeleton */}
          <aside className="hidden lg:flex flex-col w-60 border-r border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2 shrink-0">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-9 w-full rounded-lg bg-slate-100 dark:bg-slate-800/70" />
            ))}
          </aside>

          {/* Main content skeleton */}
          <main className="px-3.5 sm:px-6 lg:px-8 py-4 sm:py-8 flex-1 w-full space-y-6 overflow-y-auto min-h-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
              <div className="space-y-2">
                <div className="h-7 w-64 rounded-lg bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-96 max-w-full rounded bg-slate-100 dark:bg-slate-800/60" />
              </div>
              <div className="h-9 w-44 rounded-lg bg-slate-200 dark:bg-slate-800 shrink-0" />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 space-y-2"
                >
                  <div className="h-3 w-20 rounded bg-slate-100 dark:bg-slate-800" />
                  <div className="h-6 w-12 rounded bg-slate-200 dark:bg-slate-700" />
                </div>
              ))}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="h-4 w-44 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-64 rounded bg-slate-100 dark:bg-slate-800/60" />
                </div>
                <div className="h-9 w-52 rounded-lg bg-slate-100 dark:bg-slate-800/60" />
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {[1, 2, 3, 4, 5].map((row) => (
                  <div key={row} className="px-5 py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800" />
                      <div className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-800" />
                    </div>
                    <div className="h-4 w-24 rounded bg-slate-100 dark:bg-slate-800/60 hidden md:block" />
                    <div className="h-5 w-16 rounded-full bg-slate-100 dark:bg-slate-800/60" />
                    <div className="h-5 w-16 rounded-full bg-slate-100 dark:bg-slate-800/60" />
                  </div>
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen h-[100dvh] bg-gray-50 dark:bg-gray-950 flex flex-col font-sans transition-colors duration-300 overflow-hidden">
      <SysAdminHeader
        user={user}
        onLogout={onLogout}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      {/* SUPER ADMIN WORKSPACE LAYOUT WITH SIDEBAR */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Superadmin Sidebar Menu */}
        <SysAdminSidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          setMobileOpen={setMobileMenuOpen}
          onOnboardClick={() => {
            setShowOnboardModal(true);
            setOnboardedResult(null);
          }}
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-6 min-h-0">
          {activeTab === "organizations" && (
            <>
              {/* HEADER SECTION */}
              <div className={`${HEADER} border-b border-slate-200/80 dark:border-slate-800 pb-4`}>
                <div className="min-w-0">
                  <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                    Organizations Administration
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Manage tenant workspaces, representatives, and platform usage
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => {
                      setShowOnboardModal(true);
                      setOnboardedResult(null);
                    }}
                    className={ADD_BUTTON}
                  >
                    <Plus size={16} />
                    Onboard Organization
                  </button>
                </div>
              </div>

              {/* PLATFORM KPI CARDS */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: "Total Organizations", value: stats.total, icon: Building },
                  { label: "Active Tenants", value: stats.active, icon: CheckCircle2 },
                  { label: "Platform Users", value: stats.totalMembers, icon: Users },
                  { label: "Platform Tasks", value: stats.totalTasks, icon: Layers },
                ].map(({ label, value, icon: Icon }) => (
                  <div
                    key={label}
                    className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className={LABEL_CLASS}>{label}</p>
                      <Icon className="w-4 h-4 text-slate-400 shrink-0" />
                    </div>
                    <p className={`${VALUE_CLASS} mt-1.5`}>{value}</p>
                  </div>
                ))}
              </div>


              {/* ORGANIZATIONS DIRECTORY TABLE */}
              <OrgListTable
                organizations={organizations}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                onPageChange={setCurrentPage}
                tableLoading={tableLoading}
                togglingStatus={togglingStatus}
                onToggleActive={handleToggleActive}
                onEditClick={handleEditClick}
                onDeleteClick={handleDelete}
                onResetPasswordClick={handleResetPassword}
                onInspectClick={setInspectingOrg}
                onExportCSV={exportOrganizationsCSV}
              />
            </>
          )}

          {/* PLANS & PRICING CONFIGURATION VIEW */}
          {activeTab === "plans" && (
            <SysAdminPlansView />
          )}

          {/* PAYMENT HISTORY VIEW */}
          {activeTab === "payments" && (
            <SysAdminPaymentsView />
          )}
        </main>
      </div>

      {/* 1-Click Reset Password Confirmation Modal */}
      <ResetPasswordModal
        isOpen={Boolean(resetPasswordOrg)}
        onClose={() => {
          setResetPasswordOrg(null);
          setResetResult(null);
        }}
        org={resetPasswordOrg}
        result={resetResult}
        loading={resettingPassword}
        onConfirm={handleResetPasswordConfirm}
        onCopy={handleCopyResetPassword}
        copied={copiedReset}
      />

      {/* Organization View Modal */}
      <TenantDetailModal
        org={inspectingOrg}
        onClose={() => setInspectingOrg(null)}
      />

      {/* Onboard Organization Modal */}
      <OnboardOrgModal
        isOpen={showOnboardModal}
        onClose={() => {
          setShowOnboardModal(false);
          setOnboardedResult(null);
        }}
        newOrg={newOrg}
        setNewOrg={setNewOrg}
        onboardedResult={onboardedResult}
        onboardSubmit={handleOnboardSubmit}
        onboarding={onboarding}
        copied={copied}
        onCopyPassword={handleCopyPassword}
      />

      {/* Edit Organization Modal */}
      <EditOrgModal
        editingOrg={editingOrg}
        onClose={() => setEditingOrg(null)}
        editForm={editForm}
        setEditForm={setEditForm}
        updating={updating}
        onUpdateSubmit={handleUpdate}
      />

      {/* Deactivate Organization Modal */}
      <DeactivateOrgModal
        deactivatingOrg={deactivatingOrg}
        onClose={() => setDeactivatingOrg(null)}
        deactivateRemark={deactivateRemark}
        setDeactivateRemark={setDeactivateRemark}
        togglingStatus={togglingStatus}
        onSubmit={submitDeactivation}
      />

      {/* Delete Organization Confirmation Modal */}
      <DeleteOrgModal
        deletingOrg={deletingOrg}
        onClose={() => setDeletingOrg(null)}
        onConfirm={handleDeleteConfirm}
        deleting={deleting}
      />

      {/* Restore / Activate Organization Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(restoringOrg)}
        onClose={() => setRestoringOrg(null)}
        onConfirm={handleRestoreOrgConfirm}
        title={ORG_MODALS_TEXTS.RESTORE_TITLE}
        message={
          <>
            {ORG_MODALS_TEXTS.RESTORE_CONFIRM_QUESTION(restoringOrg?.name || "")}
          </>
        }
        confirmText={ORG_MODALS_TEXTS.BTN_RESTORE}
        cancelText={ORG_MODALS_TEXTS.BTN_CANCEL}
        loading={togglingStatus}
      />
    </div>
  );
};

export default SystemAdminDashboard;
