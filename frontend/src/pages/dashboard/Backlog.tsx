import React from "react";
import { Plus, Layers, FolderPlus } from "lucide-react";
import TaskModal from "../../components/TaskModal";
import { Button } from "../../components/ui/Button";
import { FilterSelect } from "../../components/ui/FilterSelect";
import { BacklogModals } from "./components/backlog/BacklogModals";
import { BacklogSprintAccordion } from "./components/backlog/BacklogSprintAccordion";
import { BacklogTasksSection } from "./components/backlog/BacklogTasksSection";
import { BacklogSkeleton } from "./components/backlog/BacklogSkeleton";
import { useBacklog } from "./hooks/useBacklog";
import { BACKLOG_TEXTS } from "../../constants/uiTexts";
import { calculateSprintMetrics } from "../../utils";

export const Backlog: React.FC = () => {
  const {
    sprints,
    backlogTasks,
    epics,
    loading,
    selectedEpicFilter,
    setSelectedEpicFilter,
    isTaskModalOpen,
    setIsTaskModalOpen,
    selectedTaskToEdit,
    setSelectedTaskToEdit,
    showCreateSprint,
    setShowCreateSprint,
    newSprintName,
    setNewSprintName,
    showStartSprint,
    setShowStartSprint,
    startGoal,
    setStartGoal,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    showCreateEpic,
    setShowCreateEpic,
    newEpicName,
    setNewEpicName,
    newEpicColor,
    setNewEpicColor,
    newEpicDesc,
    setNewEpicDesc,
    activeInlineCreator,
    setActiveInlineCreator,
    inlineTitle,
    setInlineTitle,
    inlineIssueType,
    setInlineIssueType,
    openSections,
    toggleSection,
    expandedSprintId,
    setExpandedSprintId,
    confirmCompleteSprintId,
    setConfirmCompleteSprintId,
    confirmDeleteSprintId,
    setConfirmDeleteSprintId,
    creatingSprint,
    startingSprint,
    completingSprint,
    deletingSprint,
    creatingEpic,
    creatingInlineIssue,
    loadData,
    handleCreateSprint,
    handleStartSprint,
    handleConfirmCompleteSprint,
    handleConfirmDeleteSprint,
    handleCreateEpic,
    handleMoveTask,
    handleCreateInlineIssue,
    filterByEpic,
    hasInitialLoaded,
  } = useBacklog();

  if ((loading || !hasInitialLoaded) && sprints.length === 0 && backlogTasks.length === 0) {
    return <BacklogSkeleton />;
  }

  return (
    <div className="w-full space-y-6 font-sans">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {BACKLOG_TEXTS.PAGE_TITLE}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {BACKLOG_TEXTS.PAGE_SUBTITLE}
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Button
            variant="primary"
            size="md"
            onClick={() => setShowCreateSprint(true)}
            icon={<Plus className="w-4 h-4" />}
          >
            {BACKLOG_TEXTS.BTN_CREATE_SPRINT}
          </Button>
        </div>
      </div>

      {/* Unified Filter Toolbar Matching Dashboard */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 bg-white dark:bg-slate-900/90 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-lg border border-slate-200/80 dark:border-slate-800/80 shadow-2xs mb-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Epic Filter Select */}
          <FilterSelect
            label="Epic"
            value={selectedEpicFilter || "all"}
            options={[
              { label: BACKLOG_TEXTS.EPICS_FILTER_ALL, value: "all" },
              ...epics.map((epic) => ({
                label: epic.name,
                value: epic._id,
                icon: (
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      epic.color === "emerald"
                        ? "bg-emerald-500"
                        : epic.color === "violet"
                        ? "bg-violet-500"
                        : epic.color === "amber"
                        ? "bg-amber-500"
                        : epic.color === "rose"
                        ? "bg-rose-500"
                        : epic.color === "indigo"
                        ? "bg-indigo-500"
                        : "bg-sky-500"
                    }`}
                  />
                ),
              })),
            ]}
            onChange={(val) => setSelectedEpicFilter(val === "all" ? null : val)}
          />

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCreateEpic(true)}
            icon={<FolderPlus className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />}
            className="h-[38px] rounded-xl text-xs font-semibold shrink-0"
          >
            {BACKLOG_TEXTS.BTN_NEW_EPIC}
          </Button>

          {selectedEpicFilter && (
            <button
              type="button"
              onClick={() => setSelectedEpicFilter(null)}
              className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer hover:bg-sky-50 dark:hover:bg-slate-800 border border-transparent hover:border-sky-100 dark:hover:border-slate-700"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Quick summary */}
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0 self-start sm:self-auto">
          <span>
            {sprints.length} {sprints.length === 1 ? "sprint" : "sprints"} • {backlogTasks.length} backlog issues
          </span>
        </div>
      </div>

      <div className="w-full space-y-2.5 sm:space-y-3">
        {/* Planned / Active Sprints */}
        {sprints.map((sprint) => {
          const filteredTasks = filterByEpic(sprint.tasks || []);
          const { todo, progress, done } =
            calculateSprintMetrics(filteredTasks);
          return (
            <BacklogSprintAccordion
              key={sprint._id}
              sprint={sprint}
              isCollapsed={!openSections[sprint._id]}
              onToggleCollapse={() => toggleSection(sprint._id)}
              expandedSprintId={expandedSprintId}
              setExpandedSprintId={setExpandedSprintId}
              filteredTasks={filteredTasks}
              todo={todo}
              progress={progress}
              done={done}
              setShowStartSprint={setShowStartSprint}
              setConfirmCompleteSprintId={setConfirmCompleteSprintId}
              setConfirmDeleteSprintId={setConfirmDeleteSprintId}
              handleMoveTask={handleMoveTask}
              setSelectedTaskToEdit={setSelectedTaskToEdit}
              setIsTaskModalOpen={setIsTaskModalOpen}
              activeInlineCreator={activeInlineCreator}
              setActiveInlineCreator={setActiveInlineCreator}
              inlineIssueType={inlineIssueType}
              setInlineIssueType={setInlineIssueType}
              inlineTitle={inlineTitle}
              setInlineTitle={setInlineTitle}
              handleCreateInlineIssue={handleCreateInlineIssue}
              creatingInlineIssue={creatingInlineIssue}
              sprints={sprints}
            />
          );
        })}

        {/* BACKLOG ISSUES CONTAINER */}
        <BacklogTasksSection
          isCollapsed={!openSections["backlog"]}
          onToggleCollapse={() => toggleSection("backlog")}
          expandedSprintId={expandedSprintId}
          setExpandedSprintId={setExpandedSprintId}
          backlogTasks={backlogTasks}
          filterByEpic={filterByEpic}
          handleMoveTask={handleMoveTask}
          setSelectedTaskToEdit={setSelectedTaskToEdit}
          setIsTaskModalOpen={setIsTaskModalOpen}
          activeInlineCreator={activeInlineCreator}
          setActiveInlineCreator={setActiveInlineCreator}
          inlineIssueType={inlineIssueType}
          setInlineIssueType={setInlineIssueType}
          inlineTitle={inlineTitle}
          setInlineTitle={setInlineTitle}
          handleCreateInlineIssue={handleCreateInlineIssue}
          creatingInlineIssue={creatingInlineIssue}
          sprints={sprints}
        />
      </div>

      {isTaskModalOpen && (
        <TaskModal
          isOpen={isTaskModalOpen}
          onClose={() => {
            setIsTaskModalOpen(false);
            setSelectedTaskToEdit(null);
            loadData();
          }}
          taskToEdit={selectedTaskToEdit}
          onSave={loadData}
        />
      )}

      <BacklogModals
        showCreateSprint={showCreateSprint}
        setShowCreateSprint={setShowCreateSprint}
        newSprintName={newSprintName}
        setNewSprintName={setNewSprintName}
        creatingSprint={creatingSprint}
        handleCreateSprint={handleCreateSprint}
        showStartSprint={showStartSprint}
        setShowStartSprint={setShowStartSprint}
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
        startGoal={startGoal}
        setStartGoal={setStartGoal}
        startingSprint={startingSprint}
        handleStartSprint={handleStartSprint}
        showCreateEpic={showCreateEpic}
        setShowCreateEpic={setShowCreateEpic}
        newEpicName={newEpicName}
        setNewEpicName={setNewEpicName}
        newEpicColor={newEpicColor}
        setNewEpicColor={setNewEpicColor}
        newEpicDesc={newEpicDesc}
        setNewEpicDesc={setNewEpicDesc}
        creatingEpic={creatingEpic}
        handleCreateEpic={handleCreateEpic}
        confirmCompleteSprintId={confirmCompleteSprintId}
        setConfirmCompleteSprintId={setConfirmCompleteSprintId}
        completingSprint={completingSprint}
        handleConfirmCompleteSprint={handleConfirmCompleteSprint}
        confirmDeleteSprintId={confirmDeleteSprintId}
        setConfirmDeleteSprintId={setConfirmDeleteSprintId}
        deletingSprint={deletingSprint}
        handleConfirmDeleteSprint={handleConfirmDeleteSprint}
      />
    </div>
  );
};

export default Backlog;
