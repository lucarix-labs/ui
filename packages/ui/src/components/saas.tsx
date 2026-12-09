import { useId, useRef } from "react";
import { Button } from "./button.js";
import { Table } from "./collections.js";
import { Badge, Card } from "./display.js";
import { Popover, PopoverContent, PopoverTrigger } from "./overlays.js";
import styles from "../styles/advanced.module.css";

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  interval?: string;
  description?: string;
  features: readonly string[];
  actionLabel?: string;
  highlight?: string;
}

export interface PricingCardProps {
  plan: PricingPlan;
  selected?: boolean;
  onSelect?: (id: string) => void;
}

export function PricingCard({
  plan,
  selected = false,
  onSelect,
}: PricingCardProps) {
  return (
    <Card
      className={styles.pricingCard}
      data-featured={Boolean(plan.highlight) || undefined}
    >
      <div className={styles.planHeading}>
        <h3>{plan.name}</h3>
        {plan.highlight && <Badge>{plan.highlight}</Badge>}
      </div>
      <p className={styles.price}>
        <strong>{plan.price}</strong>
        {plan.interval && <span> / {plan.interval}</span>}
      </p>
      {plan.description && <p>{plan.description}</p>}
      <ul role="list">
        {plan.features.map((feature, index) => (
          <li key={`${index}-${feature}`}>{feature}</li>
        ))}
      </ul>
      {selected ? (
        <Badge tone="success">Current plan</Badge>
      ) : (
        onSelect && (
          <Button
            onClick={() => onSelect(plan.id)}
            variant={plan.highlight ? "solid" : "outline"}
          >
            {plan.actionLabel ?? `Choose ${plan.name}`}
          </Button>
        )
      )}
    </Card>
  );
}

export interface PricingTableProps {
  label: string;
  plans: readonly PricingPlan[];
  selectedId?: string;
  onSelect?: (id: string) => void;
}

export function PricingTable({
  label,
  plans,
  selectedId,
  onSelect,
}: PricingTableProps) {
  return (
    <section aria-label={label} className={styles.pricingGrid}>
      {plans.map((plan) => (
        <PricingCard
          key={plan.id}
          plan={plan}
          selected={plan.id === selectedId}
          {...(onSelect ? { onSelect } : {})}
        />
      ))}
    </section>
  );
}

export interface ComparisonColumn {
  id: string;
  label: string;
}
export interface ComparisonFeature {
  id: string;
  label: string;
  values: Readonly<Record<string, boolean | string | undefined>>;
}

export interface FeatureComparisonProps {
  caption: string;
  columns: readonly ComparisonColumn[];
  features: readonly ComparisonFeature[];
  featureLabel?: string;
  includedLabel?: string;
  unavailableLabel?: string;
}

export function FeatureComparison({
  caption,
  columns,
  features,
  featureLabel = "Feature",
  includedLabel = "Included",
  unavailableLabel = "Unavailable",
}: FeatureComparisonProps) {
  return (
    <Table scrollLabel={caption + " table"}>
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">{featureLabel}</th>
          {columns.map(({ id, label }) => (
            <th key={id} scope="col">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {features.map(({ id, label, values }) => (
          <tr key={id}>
            <th scope="row">{label}</th>
            {columns.map((column) => {
              const value = values[column.id];
              return (
                <td key={column.id}>
                  {typeof value === "string"
                    ? value
                    : value
                      ? includedLabel
                      : unavailableLabel}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

export interface SubscriptionCardProps {
  plan: string;
  status: string;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  description?: string;
  renewal?: { dateTime: string; label: string };
  manageLabel?: string;
  onManage?: () => void;
}

export function SubscriptionCard({
  plan,
  status,
  tone = "neutral",
  description,
  renewal,
  manageLabel = "Manage subscription",
  onManage,
}: SubscriptionCardProps) {
  return (
    <Card className={styles.subscription}>
      <div className={styles.planHeading}>
        <h3>{plan} subscription</h3>
        <Badge tone={tone}>{status}</Badge>
      </div>
      {description && <p>{description}</p>}
      {renewal && (
        <p>
          Renews <time dateTime={renewal.dateTime}>{renewal.label}</time>
        </p>
      )}
      {onManage && (
        <Button variant="outline" onClick={onManage}>
          {manageLabel}
        </Button>
      )}
    </Card>
  );
}

export interface ActivityEntry {
  id: string;
  title: string;
  description?: string;
  time?: { dateTime: string; label: string };
}
export interface ActivityFeedProps {
  label: string;
  entries: readonly ActivityEntry[];
  emptyLabel?: string;
}

export function ActivityFeed({
  label,
  entries,
  emptyLabel = "No activity yet.",
}: ActivityFeedProps) {
  return (
    <section aria-label={label} className={styles.feed}>
      <h3>{label}</h3>
      {entries.length ? (
        <ol className={styles.feedItems} role="list">
          {entries.map((entry) => (
            <li key={entry.id}>
              <strong>{entry.title}</strong>
              {entry.description && <p>{entry.description}</p>}
              {entry.time && (
                <time dateTime={entry.time.dateTime}>{entry.time.label}</time>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p>{emptyLabel}</p>
      )}
    </section>
  );
}

export interface NotificationEntry extends ActivityEntry {
  read?: boolean;
}
export interface NotificationCenterProps {
  label?: string;
  notifications: readonly NotificationEntry[];
  onRead?: (id: string) => void;
  onReadAll?: () => void;
  readLabel?: string;
  unreadLabel?: string;
  readAllLabel?: string;
  emptyLabel?: string;
}

export function NotificationCenter({
  label = "Notifications",
  notifications,
  onRead,
  onReadAll,
  readLabel = "Mark read",
  unreadLabel = "unread",
  readAllLabel = "Mark all read",
  emptyLabel = "No notifications.",
}: NotificationCenterProps) {
  const heading = useId();
  const headingElement = useRef<HTMLHeadingElement>(null);
  const unread = notifications.filter(
    (notification) => !notification.read,
  ).length;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          aria-label={`${label}, ${unread} ${unreadLabel}`}
        >
          {label} <Badge>{unread}</Badge>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-labelledby={heading}
        className={styles.notifications}
        align="end"
      >
        <div className={styles.planHeading}>
          <h3 id={heading} ref={headingElement} tabIndex={-1}>
            {label}
          </h3>
          {onReadAll && (
            <Button
              variant="outline"
              size="sm"
              disabled={!unread}
              onClick={() => {
                headingElement.current?.focus();
                onReadAll();
              }}
            >
              {readAllLabel}
            </Button>
          )}
        </div>
        {notifications.length ? (
          <ul role="list" className={styles.feedItems}>
            {notifications.map((item) => (
              <li key={item.id}>
                <div className={styles.planHeading}>
                  <strong>{item.title}</strong>
                  {!item.read && <Badge>{unreadLabel}</Badge>}
                </div>
                {item.description && <p>{item.description}</p>}
                {item.time && (
                  <time dateTime={item.time.dateTime}>{item.time.label}</time>
                )}
                {!item.read && onRead && (
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`${readLabel}: ${item.title}`}
                    onClick={() => {
                      headingElement.current?.focus();
                      onRead(item.id);
                    }}
                  >
                    {readLabel}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p>{emptyLabel}</p>
        )}
      </PopoverContent>
    </Popover>
  );
}
