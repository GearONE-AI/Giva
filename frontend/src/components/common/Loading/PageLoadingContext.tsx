import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

interface PageLoadingContextValue {
  pendingCount: number;
  setTaskLoading: (taskId: string, loading: boolean) => void;
}

const PageLoadingContext = createContext<PageLoadingContextValue>({
  pendingCount: 0,
  setTaskLoading: () => {},
});

export const PageLoadingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Set<string>>(() => new Set());

  const setTaskLoading = useCallback((taskId: string, loading: boolean) => {
    setTasks((prev) => {
      const has = prev.has(taskId);
      if (loading && has) return prev;
      if (!loading && !has) return prev;
      const next = new Set(prev);
      if (loading) next.add(taskId);
      else next.delete(taskId);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ pendingCount: tasks.size, setTaskLoading }),
    [tasks.size, setTaskLoading],
  );

  return <PageLoadingContext.Provider value={value}>{children}</PageLoadingContext.Provider>;
};

export function usePageLoading() {
  return useContext(PageLoadingContext);
}

/**
 * Reports a page's initial loading state to the global LoadingScreen.
 * Automatically clears when `loading` becomes false or when the component unmounts.
 */
export function useReportPageLoading(taskId: string, loading: boolean) {
  const { setTaskLoading } = usePageLoading();
  const initialRef = useRef(true);

  useEffect(() => {
    if (!initialRef.current && loading) return;
    setTaskLoading(taskId, loading);
    if (!loading) {
      initialRef.current = false;
    }
  }, [taskId, loading, setTaskLoading]);

  useEffect(() => {
    return () => {
      setTaskLoading(taskId, false);
    };
  }, [taskId, setTaskLoading]);
}
