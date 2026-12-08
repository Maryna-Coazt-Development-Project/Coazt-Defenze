import { CAMPAIGNS } from '../data/campaigns.js';

export const CAMPAIGN_PROGRESS_KEY = 'coazt-defenze-campaign-progress-v2';
const validIds = new Set(CAMPAIGNS.map(campaign => campaign.id));

function browserStorage() {
  try {
    return typeof globalThis !== 'undefined' && globalThis.localStorage ? globalThis.localStorage : null;
  } catch {
    return null;
  }
}

export function createCampaignProgressStore(storage = browserStorage()) {
  let localState = { completed: [] };
  const read = () => {
    try {
      const raw = storage?.getItem(CAMPAIGN_PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { completed: Array.isArray(parsed.completed) ? parsed.completed.filter(id => validIds.has(id)) : [] };
      }
    } catch { /* use the in-memory fallback */ }
    return { completed: [...localState.completed] };
  };

  const write = state => {
    localState = { completed: [...state.completed] };
    try { storage?.setItem(CAMPAIGN_PROGRESS_KEY, JSON.stringify(localState)); } catch { /* private mode may block storage */ }
    return getProgressFromState(localState);
  };

  const getProgress = () => getProgressFromState(read());
  const isUnlocked = campaignId => getProgress().unlocked.includes(campaignId);
  const complete = campaignId => {
    if (!validIds.has(campaignId)) return false;
    const current = read();
    const progress = getProgressFromState(current);
    if (!progress.unlocked.includes(campaignId)) return false;
    if (!current.completed.includes(campaignId)) current.completed.push(campaignId);
    write(current);
    return true;
  };

  return { getProgress, isUnlocked, complete };
}

function getProgressFromState(state) {
  const completed = CAMPAIGNS.map(campaign => campaign.id).filter(id => state.completed.includes(id));
  let highestUnlockedIndex = 0;
  for (let index = 0; index < CAMPAIGNS.length - 1; index += 1) {
    if (completed.includes(CAMPAIGNS[index].id)) highestUnlockedIndex = index + 1;
    else break;
  }
  return {
    completed,
    unlocked: CAMPAIGNS.slice(0, highestUnlockedIndex + 1).map(campaign => campaign.id),
    nextCampaignId: CAMPAIGNS[highestUnlockedIndex + 1]?.id || null
  };
}

const progressStore = createCampaignProgressStore();
export const getCampaignProgress = () => progressStore.getProgress();
export const isCampaignUnlocked = campaignId => progressStore.isUnlocked(campaignId);
export const completeCampaign = campaignId => progressStore.complete(campaignId);
