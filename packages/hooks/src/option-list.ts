import { useEffect, useMemo, useRef, useState } from "react";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  keywords?: readonly string[];
}

export interface OptionRequest {
  /** Null on the first page and for numbered pagination. */
  cursor: string | null;
  query: string;
  page: number;
  pageSize: number;
  signal: AbortSignal;
}
export interface OptionPage {
  options: readonly SelectOption[];
  total: number;
}
export interface CursorPage {
  options: readonly SelectOption[];
  nextCursor: string | null;
  total?: number;
}
export interface OptionListProps {
  options: readonly SelectOption[];
  searchable?: boolean;
  searchPlaceholder?: string;
  pageSize?: number | undefined;
  clearable?: boolean;
  filterOption?: ((option: SelectOption, query: string) => boolean) | undefined;
  loadOptions?:
    ((request: OptionRequest) => Promise<OptionPage | CursorPage>) | undefined;
  virtualized?: boolean;
  optionHeight?: number;
  previousLabel?: string;
  nextLabel?: string;
  retryLabel?: string;
  pageLabel?: (page: number, pages: number | null) => string;
  debounceMs?: number | undefined;
  emptyText?: string;
  loadingText?: string;
  loadErrorText?: string;
}

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const empty: readonly SelectOption[] = [];

export function useOptionList(
  props: OptionListProps,
  value: string | null,
  open: boolean,
) {
  const { options, filterOption, loadOptions, debounceMs = 250 } = props;
  const [query, setQuery] = useState("");
  const [retry, setRetry] = useState(0);
  const [remembered, remember] = useState<SelectOption>();
  const remote = !!loadOptions;
  const perPage =
    Number.isSafeInteger(props.pageSize) && props.pageSize! > 0
      ? props.pageSize!
      : remote
        ? 20
        : Math.max(1, options.length);
  const [navigation, navigate] = useState({
    page: 1,
    perPage,
    remote,
    cursors: [] as string[],
  });
  const reset = navigation.perPage !== perPage || navigation.remote !== remote;
  const requested = reset ? 1 : navigation.page;
  const cursors = reset ? [] : navigation.cursors;
  const cursor = cursors[requested - 2] ?? null;
  const [response, setResponse] = useState<{
    key: string;
    data?: OptionPage | CursorPage;
  }>();
  const key = JSON.stringify([query, requested, cursor, perPage, retry]);
  const loader = useRef(loadOptions);
  useEffect(() => {
    loader.current = loadOptions;
  }, [loadOptions]);
  useEffect(() => {
    if (!open || !remote) {
      setResponse(undefined);
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(
      async () => {
        try {
          const data = await loader.current!({
            query,
            cursor,
            page: requested,
            pageSize: perPage,
            signal,
          });
          if (signal.aborted) return;
          if (!("nextCursor" in data)) {
            const last = Math.max(1, Math.ceil(data.total / perPage));
            if (requested > last) {
              navigate({ page: last, perPage, remote, cursors: [] });
              return;
            }
          }
          setResponse({ key, data });
        } catch {
          if (!signal.aborted) setResponse({ key });
        }
      },
      query && requested === 1 ? Math.max(0, debounceMs) : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, open, remote, requested, cursor, query, perPage, debounceMs]);
  const result = response?.key === key ? response : undefined;
  const data = result?.data;
  const filtered = useMemo(() => {
    if (remote) return data?.options ?? empty;
    const needle = normalize(query.trim());
    if (!needle) return options;
    return options.filter((option) =>
      filterOption
        ? filterOption(option, query)
        : [option.label, option.value, ...(option.keywords ?? [])].some((s) =>
            normalize(s).includes(needle),
          ),
    );
  }, [options, query, filterOption, remote, data]);
  const cursorMode = data ? "nextCursor" in data : cursor !== null;
  const nextCursor = data && "nextCursor" in data ? data.nextCursor : null;
  const hasMore = nextCursor !== null && !cursors.includes(nextCursor);
  const total = remote ? (data?.total ?? filtered.length) : filtered.length;
  const pages = cursorMode
    ? requested + Number(hasMore)
    : Math.max(1, Math.ceil(total / perPage));
  const page = remote ? requested : Math.min(requested, pages);
  const items = useMemo(
    () =>
      remote || perPage >= filtered.length
        ? filtered
        : filtered.slice((page - 1) * perPage, page * perPage),
    [remote, perPage, filtered, page],
  );
  const found = useMemo(
    () =>
      value === null
        ? undefined
        : (data?.options.find((option) => option.value === value) ??
          options.find((option) => option.value === value)),
    [data, options, value],
  );
  // Keep the current label when search results or a remote page replace the source.
  useEffect(() => {
    if (value === null) remember(undefined);
    else if (
      found &&
      (remembered?.value !== value || remembered.label !== found.label)
    )
      remember(found);
  }, [found, value, remembered]);
  return {
    items,
    query,
    total,
    pages,
    page,
    cursorMode,
    pageText:
      props.pageLabel?.(page, cursorMode ? null : pages) ??
      "Page " + page + (cursorMode ? "" : " of " + pages),
    selected: found ?? (remembered?.value === value ? remembered : undefined),
    loading: open && remote && !result,
    failed: open && remote && !!result && !data,
    retry: () => setRetry((n) => n + 1),
    search(next: string) {
      setQuery(next);
      navigate({ page: 1, perPage, remote, cursors: [] });
    },
    goTo(next: number) {
      if (!Number.isSafeInteger(next) || (remote && !result)) return;
      const target = Math.min(pages, Math.max(1, next));
      if (target === page) return;
      navigate({
        page: target,
        perPage,
        remote,
        cursors:
          target > page && nextCursor !== null
            ? [...cursors, nextCursor]
            : cursors.slice(0, target - 1),
      });
    },
    remember,
  };
}
