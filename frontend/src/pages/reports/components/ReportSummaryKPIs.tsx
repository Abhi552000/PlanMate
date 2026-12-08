import React from "react";
import { ReportSummaryKPIsProps } from "../../../types";
import {
  STAT_CARD,
  STATS_GRID,
  VALUE_CLASS,
  LABEL_CLASS,
} from "../../../assets/dummy";

export const ReportSummaryKPIs: React.FC<ReportSummaryKPIsProps> = ({ kpis, onFilterClick }) => {
  const cards = [
    {
      id: "completed",
      label: "Resolved",
      count: kpis.completedCount,
    },
    {
      id: "inProgress",
      label: kpis.inProgressCount > 0 ? "In Progress" : "Open Work",
      count: kpis.inProgressCount > 0 ? kpis.inProgressCount : kpis.openCount,
    },
    {
      id: "created",
      label: "Created",
      count: kpis.createdCount,
    },
    {
      id: "due",
      label: "Due Soon",
      count: kpis.dueCount,
    },
  ];

  return (
    <div className={STATS_GRID}>
      {cards.map((card) => (
        <div
          key={card.id}
          onClick={() => onFilterClick?.(card.id)}
          className={`${STAT_CARD} border-gray-200 dark:border-gray-800 dark:bg-gray-900/60 hover:border-gray-300 dark:hover:border-gray-700 transition-all cursor-pointer`}
        >
          <div className="min-w-0">
            <p className={`${VALUE_CLASS} text-gray-900 dark:text-gray-100 font-bold`}>
              {card.count}
            </p>
            <p className={`${LABEL_CLASS} text-gray-500 dark:text-gray-400 mt-0.5`}>
              {card.label}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
