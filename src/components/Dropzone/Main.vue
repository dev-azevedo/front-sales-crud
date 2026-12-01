<template>
  <div
    class="w-full"
    @dragenter.prevent="OnDragEnter"
    @dragleave.prevent="OnDragLeave"
    @dragover.prevent
    @drop.prevent="onDrop"
  >
    <label
      for="upload"
      class="relative flex min-h-[132px] w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[14px] border border-dashed p-4 text-center transition-colors"
      :class="
        isDragging
          ? 'border-brand bg-brand-soft'
          : 'border-[#C7C7CC] bg-canvas hover:bg-hairline'
      "
    >
      <div
        v-show="loading"
        class="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-[14px] bg-white/85"
      >
        <span class="text-sm font-semibold">Enviando…</span>
        <span class="text-xs text-muted">Isso pode levar alguns segundos</span>
      </div>

      <i class="bi bi-image text-2xl text-muted" aria-hidden="true"></i>
      <span class="text-sm font-semibold text-ink">{{ titleDropzone }}</span>
      <span class="text-xs text-muted">JPG ou PNG</span>
    </label>

    <ul v-if="listFilesUpload.length" class="mt-2 flex flex-col gap-1.5">
      <li
        v-for="(file, index) in listFilesUpload"
        :key="index"
        class="flex items-center gap-3 rounded-[12px] border border-line bg-white py-2 pl-3 pr-2"
      >
        <i class="bi bi-file-earmark-image text-muted" aria-hidden="true"></i>
        <span class="min-w-0 flex-grow truncate text-sm" :title="file.name">{{
          file.name
        }}</span>
        <button
          type="button"
          class="btn-icon-danger"
          :aria-label="`Remover ${file.name}`"
          @click.prevent="removeFile(index)"
        >
          <i class="bi bi-x-lg text-xs" aria-hidden="true"></i>
        </button>
      </li>
    </ul>

    <input
      class="hidden"
      :disabled="loading"
      type="file"
      id="upload"
      :accept="acceptTypes"
      @change.prevent="onInputChange($event)"
    />
  </div>
</template>

<script setup>
import { ref, defineEmits, defineProps, computed, watch } from "vue";
import toast from "@/services/Toast";

const isDragging = ref(false);
const dragCount = ref(0);
const listFilesUpload = ref([]);
const acceptTypes = ref([".jpg", ".jpeg", ".png"]);

const emit = defineEmits(["onFileUpload"]);
const props = defineProps(["titleDropzone", "isLoading", "files"]);

const titleDropzone = computed(() => props.titleDropzone);
const hasFile = computed(() => props.files.length > 0);
const loading = computed(() => props.isLoading);

watch(hasFile, () => {
  listFilesUpload.value = props.files;
});

const OnDragEnter = () => {
  dragCount.value++;
  isDragging.value = true;

  return false;
};

const OnDragLeave = () => {
  dragCount.value--;
  if (dragCount.value <= 0) isDragging.value = false;
};

const onDrop = (e) => {
  const files = e.dataTransfer.files;

  isDragging.value = false;

  [...files].map((file) => {
    const ext = file?.name.split(".").pop();

    if (acceptTypes.value.includes("." + ext)) {
      listFilesUpload.value = [file];

      return emit("onFileUpload", listFilesUpload.value);
    }

    const message = `<div class="flex flex-col">
        <h3 class="font-semibold">Tipo de arquivo não suportado!</h3>
        <p>Envie uma imagem JPG ou PNG.</p>
      </div>`;

    toast.error(message, {
      timer: 3000,
      dangerouslyHTMLString: true,
    });
  });
};

const removeFile = (pos) => {
  listFilesUpload.value.splice(pos, 1);

  return emit("onFileUpload", listFilesUpload.value);
};

const onInputChange = (e) => {
  const files = e.target.files;

  [...files].map((file) => {
    const ext = file?.name.split(".").pop();

    if (acceptTypes.value.includes("." + ext)) {
      listFilesUpload.value = [file];

      return emit("onFileUpload", listFilesUpload.value);
    }

    const message = `<div class="flex flex-col">
        <h3 class="font-semibold">Tipo de arquivo não suportado!</h3>
        <p>Envie uma imagem JPG ou PNG.</p>
      </div>`;

    toast.error(message, {
      timer: 3000,
      dangerouslyHTMLString: true,
    });
  });
};
</script>
