<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useItemStore } from '../stores/itemStore'
import { useAuthStore } from '../stores/authStore'

const route = useRoute()
const router = useRouter()
const store = useItemStore()
const authStore = useAuthStore()
const error = ref('')

const emojiOptions = ['🎒', '📚', '💡', '⌨️', '🎧', '📦', '🚲', '🖊️', '🧴', '🧸', '🖼️', '☕']
const isEditMode = computed(() => Boolean(route.params.id))
const editingItem = computed(() => (isEditMode.value ? store.getItemById(route.params.id) : null))
const isFreeItem = computed(() => form.priceType === '免费漂流')

const form = reactive({
  title: '',
  category: '学习资料',
  condition: '八成新',
  location: '',
  owner: authStore.currentUser?.nickname || '我',
  contact: authStore.currentUser?.contact || '',
  priceType: '免费漂流',
  price: 0,
  imageType: 'emoji',
  image: '🎒',
  imageData: '',
  tags: '',
  description: ''
})

/**
 * 将已有物品数据回填到编辑表单。
 * tags 在 Store 中以数组保存，回填时转换为便于用户编辑的空格分隔字符串。
 */
function fillFormForEdit() {
  const item = editingItem.value
  if (!item) {
    error.value = '未找到需要编辑的物品。'
    return
  }

  if (!store.isOwnedByCurrentUser(item)) {
    error.value = '只能编辑自己发布的物品。'
    return
  }

  Object.assign(form, {
    title: item.title,
    category: item.category,
    condition: item.condition,
    location: item.location,
    owner: item.owner,
    contact: item.contact,
    priceType: item.priceType,
    price: item.price,
    imageType: item.imageType || 'emoji',
    image: item.image || '🎒',
    imageData: item.imageData || '',
    tags: item.tags.join(' '),
    description: item.description
  })
}

onMounted(() => {
  if (isEditMode.value) fillFormForEdit()
})

watch(
  () => form.priceType,
  (priceType) => {
    if (priceType === '免费漂流') form.price = 0
  }
)

watch(
  () => form.imageType,
  (imageType) => {
    if (imageType === 'emoji') {
      form.imageData = ''
      if (!form.image) form.image = '🎒'
    }
  }
)

/**
 * 读取用户上传的本地图片并转换为 Data URL。
 * 图片只保存在浏览器本地存储中，用于课程项目演示，不上传至服务器。
 *
 * @param {Event} event 文件选择事件
 */
function handleImageUpload(event) {
  const file = event.target.files?.[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    error.value = '请选择图片文件。'
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    form.imageType = 'photo'
    form.imageData = String(reader.result)
  }
  reader.readAsDataURL(file)
}

/**
 * 发布表单校验保持前端侧最小必要规则。
 * 真实生产系统仍需在服务端重复校验，避免恶意或异常数据写入。
 */
function validateForm() {
  if (!form.title.trim()) return '请填写物品名称。'
  if (!form.location.trim()) return '请填写交接地点。'
  if (!form.contact.trim()) return '请填写联系方式。'
  if (!form.description.trim()) return '请填写物品描述。'
  if (form.imageType === 'photo' && !form.imageData) return '请选择一张封面照片，或切换为 Emoji 封面。'
  if (!isFreeItem.value && Number(form.price) < 0) return '价格不能为负数。'
  return ''
}

function submitForm() {
  error.value = validateForm()
  if (error.value) return

  if (isEditMode.value) {
    const updated = store.updateItem(route.params.id, { ...form })
    if (!updated) {
      error.value = '保存失败，请确认该物品属于当前登录用户。'
      return
    }
    router.push(`/items/${route.params.id}`)
    return
  }

  const id = store.addItem({ ...form })
  router.push(`/items/${id}`)
}
</script>

<template>
  <section class="page-title">
    <h1>{{ isEditMode ? '编辑闲置物品' : '发布闲置物品' }}</h1>
    <p>
      {{ isEditMode ? '修改已发布物品的信息，保存后会同步更新列表与详情页。' : '填写基本信息后，物品会加入本地演示数据并显示在列表中。' }}
    </p>
  </section>

  <form class="publish-form" @submit.prevent="submitForm">
    <label>物品名称<input v-model.trim="form.title" required maxlength="40" /></label>
    <label>分类
      <select v-model="form.category">
        <option>学习资料</option>
        <option>数码配件</option>
        <option>生活用品</option>
        <option>其他</option>
      </select>
    </label>
    <label>成色
      <select v-model="form.condition">
        <option>全新</option>
        <option>九成新</option>
        <option>八成新</option>
        <option>七成新</option>
        <option>有明显使用痕迹</option>
      </select>
    </label>
    <label>交接地点<input v-model.trim="form.location" required maxlength="30" /></label>
    <label>联系方式<input v-model.trim="form.contact" required maxlength="40" /></label>
    <label>价格方式
      <select v-model="form.priceType">
        <option>免费漂流</option>
        <option>低价转让</option>
        <option>以物换物</option>
      </select>
    </label>
    <label>价格
      <input
        v-model.number="form.price"
        type="number"
        min="0"
        :disabled="isFreeItem"
        :placeholder="isFreeItem ? '免费漂流固定为0元' : '请输入价格'"
      />
    </label>

    <label>封面类型
      <select v-model="form.imageType">
        <option value="emoji">Emoji 图标</option>
        <option value="photo">本地照片</option>
      </select>
    </label>

    <label v-if="form.imageType === 'emoji'">Emoji 图标
      <select v-model="form.image">
        <option v-for="emoji in emojiOptions" :key="emoji" :value="emoji">{{ emoji }}</option>
      </select>
    </label>

    <label v-else>上传照片
      <input type="file" accept="image/*" @change="handleImageUpload" />
    </label>

    <div class="cover-preview full-row">
      <img v-if="form.imageType === 'photo' && form.imageData" :src="form.imageData" alt="物品封面预览" />
      <span v-else>{{ form.image }}</span>
    </div>

    <label>标签<input v-model.trim="form.tags" placeholder="例如：教材 期末复习" maxlength="40" /></label>
    <label class="full-row">物品描述<textarea v-model.trim="form.description" required maxlength="160" /></label>
    <p v-if="error" class="form-error">{{ error }}</p>
    <div class="form-actions full-row">
      <button class="primary-button" type="submit">{{ isEditMode ? '保存修改' : '提交发布' }}</button>
      <button class="secondary-button" type="button" @click="router.back()">取消</button>
    </div>
  </form>
</template>
