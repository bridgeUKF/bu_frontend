import type { ContentItem, ReactionResult, ReactionValue } from '~/types/api';
import { apiErrorMessage } from '~/types/api';



export function useContentActions(source: Ref<ContentItem | null>) {
  const { call } = useApi();
  const toast = useToast();

  const likeCount = ref(0);
  const dislikeCount = ref(0);
  const myReaction = ref<ReactionValue | null>(null);
  const isFavorite = ref(false);
  const busy = ref(false);

  watch(source, (v) => {
    likeCount.value = v?.likeCount ?? 0;
    dislikeCount.value = v?.dislikeCount ?? 0;
  }, { immediate: true });

  function applyCounts(res: ReactionResult) {
    likeCount.value = res.likeCount;
    dislikeCount.value = res.dislikeCount;
  }

  async function toggleReaction(value: ReactionValue) {
    const id = source.value?.id;
    if (!id || busy.value) return;
    busy.value = true;
    const prev = myReaction.value;
    try {
      if (prev === value) {
        const res = await call<{ likeCount: number; dislikeCount: number }>(
          `/content/${id}/reaction`,
          { method: 'DELETE' },
        );
        myReaction.value = null;
        likeCount.value = res.likeCount;
        dislikeCount.value = res.dislikeCount;
      } else {
        const res = await call<ReactionResult>(`/content/${id}/reaction`, {
          method: 'PUT',
          body: { value },
        });
        myReaction.value = value;
        applyCounts(res);
      }
    } catch (err) {
      myReaction.value = prev;
      toast.add({ title: apiErrorMessage(err), color: 'error' });
    } finally {
      busy.value = false;
    }
  }

  async function toggleFavorite() {
    const id = source.value?.id;
    if (!id || busy.value) return;
    busy.value = true;
    const prev = isFavorite.value;
    isFavorite.value = !prev;
    try {
      if (!prev) {
        await call(`/content/${id}/favorite`, { method: 'POST' });
      } else {
        await call(`/content/${id}/favorite`, { method: 'DELETE' });
      }
    } catch (err) {
      isFavorite.value = prev;
      toast.add({ title: apiErrorMessage(err), color: 'error' });
    } finally {
      busy.value = false;
    }
  }

  return { likeCount, dislikeCount, myReaction, isFavorite, busy, toggleReaction, toggleFavorite };
}
