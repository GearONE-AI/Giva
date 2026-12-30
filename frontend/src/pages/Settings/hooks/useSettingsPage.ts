import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../api';
import { useSettings } from '../../../settings';
import { buildModelOptions } from '../../../utils/modelLabels';

export function useSettingsPage() {
  const { settings, update, reset } = useSettings();
  const navigate = useNavigate();
  const [chatModels, setChatModels] = useState<string[]>([]);
  const [modelsLoading, setModelsLoading] = useState(true);
  const [modelsError, setModelsError] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClearAssets, setConfirmClearAssets] = useState(false);
  const [clearingAssets, setClearingAssets] = useState(false);
  const [clearAssetsError, setClearAssetsError] = useState<string | null>(null);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState<string | null>(null);
  const savedTimer = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setModelsLoading(true);
    setModelsError(false);
    api
      .models()
      .then(({ data }) => {
        if (cancelled) return;
        setChatModels(data.filter((item) => item.engine === 'ollama').map((item) => item.name));
      })
      .catch(() => {
        if (!cancelled) setModelsError(true);
      })
      .finally(() => {
        if (!cancelled) setModelsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (savedTimer.current !== null) window.clearTimeout(savedTimer.current);
    };
  }, []);

  const flashSaved = () => {
    setSavedAt(Date.now());
    if (savedTimer.current !== null) window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSavedAt(null), 2000);
  };

  const handleUpdate = (patch: Parameters<typeof update>[0]) => {
    update(patch);
    flashSaved();
  };

  const handleReset = () => {
    reset();
    setConfirmReset(false);
    flashSaved();
  };

  const handleClearAssets = async () => {
    setClearingAssets(true);
    setClearAssetsError(null);
    try {
      const { data } = await api.jobs();
      await Promise.all(data.map((job) => api.deleteJob(job.job_id)));
      setConfirmClearAssets(false);
      flashSaved();
    } catch (err) {
      setClearAssetsError(err instanceof Error ? err.message : 'Failed to clear assets.');
    } finally {
      setClearingAssets(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    setDeleteAccountError(null);
    try {
      const token =
        localStorage.getItem('giva_access_token') || sessionStorage.getItem('giva_access_token');
      if (!token) {
        throw new Error('You must be signed in to delete your account.');
      }
      await api.auth.deleteAccount(token);
      for (const key of ['giva_access_token', 'giva_refresh_token', 'giva_user']) {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      }
      setConfirmDeleteAccount(false);
      navigate('/login', { replace: true });
    } catch (err) {
      setDeleteAccountError(err instanceof Error ? err.message : 'Failed to delete account.');
    } finally {
      setDeletingAccount(false);
    }
  };

  const modelOptions = buildModelOptions(
    settings.chatModel && !chatModels.includes(settings.chatModel)
      ? [settings.chatModel, ...chatModels]
      : chatModels,
  );

  return {
    settings,
    chatModels,
    modelOptions,
    modelsLoading,
    modelsError,
    savedAt,
    confirmReset,
    setConfirmReset,
    confirmClearAssets,
    setConfirmClearAssets,
    clearingAssets,
    clearAssetsError,
    setClearAssetsError,
    confirmDeleteAccount,
    setConfirmDeleteAccount,
    deletingAccount,
    deleteAccountError,
    setDeleteAccountError,
    handleUpdate,
    handleReset,
    handleClearAssets,
    handleDeleteAccount,
  };
}
