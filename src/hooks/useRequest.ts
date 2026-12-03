import { useEffect, useState } from 'react';
import { errorMessage } from '../utils/errors';

type RequestState<T> = { value?: T; error?: string };

export function useRequest<T>(identity: string, request: (() => Promise<T>) | undefined) {
  const [state, setState] = useState<RequestState<T> & { identity?: string }>({});
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!request) return;
    let active = true;
    void request().then(value => { if (active) setState({ identity, value }); }, error => { if (active) setState({ identity, error: errorMessage(error) }); });
    return () => { active = false; };
  }, [identity, request, revision]);
  return { ...(state.identity === identity ? state : {}), retry: () => { setState({}); setRevision(current => current + 1); } };
}
