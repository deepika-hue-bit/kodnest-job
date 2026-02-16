const ARTIFACTS_KEY = 'jobTrackerProofArtifacts';

export interface ProofArtifacts {
  lovableLink: string;
  githubLink: string;
  deployedUrl: string;
}

const URL_REGEX = /^https?:\/\/.+/;

export function isValidUrl(s: string): boolean {
  if (!s || !s.trim()) return false;
  try {
    new URL(s.trim());
    return URL_REGEX.test(s.trim());
  } catch {
    return false;
  }
}

export function getProofArtifacts(): ProofArtifacts {
  if (typeof window === 'undefined') {
    return { lovableLink: '', githubLink: '', deployedUrl: '' };
  }
  try {
    const raw = localStorage.getItem(ARTIFACTS_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<ProofArtifacts>) : {};
    return {
      lovableLink: parsed.lovableLink ?? '',
      githubLink: parsed.githubLink ?? '',
      deployedUrl: parsed.deployedUrl ?? '',
    };
  } catch {
    return { lovableLink: '', githubLink: '', deployedUrl: '' };
  }
}

export function setProofArtifacts(artifacts: ProofArtifacts): void {
  localStorage.setItem(ARTIFACTS_KEY, JSON.stringify(artifacts));
}

export function setProofArtifact(
  key: keyof ProofArtifacts,
  value: string
): void {
  const current = getProofArtifacts();
  current[key] = value;
  setProofArtifacts(current);
}

export function areAllArtifactsValid(): boolean {
  const a = getProofArtifacts();
  return (
    isValidUrl(a.lovableLink) &&
    isValidUrl(a.githubLink) &&
    isValidUrl(a.deployedUrl)
  );
}
