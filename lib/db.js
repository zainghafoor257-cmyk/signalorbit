import { supabase } from './supabase'
import bcrypt from 'bcryptjs'

const OWNER_EMAIL = process.env.OWNER_EMAIL || 'zainghafoor257@gmail.com'

// ── USERS ──────────────────────────────────────────────────────────────
export async function createUser({ name, email, username, password, pic }) {
  const hash = await bcrypt.hash(password, 12)
  const is_owner = email.toLowerCase() === OWNER_EMAIL.toLowerCase()
  const { data, error } = await supabase
    .from('users')
    .insert([{ name, email: email.toLowerCase(), username: username.toLowerCase(), password: hash, pic, is_owner }])
    .select()
    .single()
  if (error) throw error
  return sanitizeUser(data)
}

export async function loginUser({ email, password }) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email.toLowerCase())
    .single()
  if (error || !data) throw new Error('User not found')
  const match = await bcrypt.compare(password, data.password)
  if (!match) throw new Error('Wrong password')
  return sanitizeUser(data)
}

export async function getUserByEmail(email) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email.toLowerCase())
    .single()
  if (error) return null
  return sanitizeUser(data)
}

export async function checkUsernameAvailable(username) {
  const { data } = await supabase
    .from('users')
    .select('username')
    .eq('username', username.toLowerCase())
    .single()
  return !data
}

export async function updateUser(email, updates) {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('email', email.toLowerCase())
    .select()
    .single()
  if (error) throw error
  return sanitizeUser(data)
}

function sanitizeUser(u) {
  const { password, ...safe } = u
  return safe
}

// ── PROP ACCOUNTS ──────────────────────────────────────────────────────
export async function getPropAccounts(email) {
  const { data, error } = await supabase
    .from('prop_accounts')
    .select('*')
    .eq('user_email', email.toLowerCase())
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function addPropAccount(email, account) {
  const { data, error } = await supabase
    .from('prop_accounts')
    .insert([{ user_email: email.toLowerCase(), ...account }])
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deletePropAccount(id, email) {
  const { error } = await supabase
    .from('prop_accounts')
    .delete()
    .eq('id', id)
    .eq('user_email', email.toLowerCase())
  if (error) throw error
  return true
}

// ── TRADES ─────────────────────────────────────────────────────────────
export async function getTrades(email) {
  const { data, error } = await supabase
    .from('trades')
    .select('*')
    .eq('user_email', email.toLowerCase())
    .order('created_at', { ascending: false })
    .limit(50)
  if (error) throw error
  return data
}

export async function addTrade(email, trade) {
  const { data, error } = await supabase
    .from('trades')
    .insert([{ user_email: email.toLowerCase(), ...trade }])
    .select()
    .single()
  if (error) throw error
  return data
}

// ── POSTS ──────────────────────────────────────────────────────────────
export async function getPosts() {
  const { data, error } = await supabase
    .from('posts')
    .select('*, users(name, pic, is_owner)')
    .order('pinned', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(50)
  if (error) throw error
  return data
}

export async function createPost(email, { text, username, user_name, pinned }) {
  const { data, error } = await supabase
    .from('posts')
    .insert([{ user_email: email.toLowerCase(), text, username, user_name, pinned: pinned || false }])
    .select()
    .single()
  if (error) throw error
  return data
}

export async function votePost(postId, voterEmail, voteType) {
  const { data: existing } = await supabase
    .from('post_votes')
    .select('*')
    .eq('post_id', postId)
    .eq('voter_email', voterEmail.toLowerCase())
    .single()

  if (existing) {
    if (existing.vote_type === voteType) {
      await supabase.from('post_votes').delete().eq('id', existing.id)
      const field = voteType === 'agree' ? 'agree_count' : 'disagree_count'
      const { data: post } = await supabase.from('posts').select(field).eq('id', postId).single()
      await supabase.from('posts').update({ [field]: Math.max(0, post[field] - 1) }).eq('id', postId)
      return 'removed'
    } else {
      await supabase.from('post_votes').update({ vote_type: voteType }).eq('id', existing.id)
      const addField = voteType === 'agree' ? 'agree_count' : 'disagree_count'
      const removeField = voteType === 'agree' ? 'disagree_count' : 'agree_count'
      const { data: post } = await supabase.from('posts').select(`${addField}, ${removeField}`).eq('id', postId).single()
      await supabase.from('posts').update({ [addField]: post[addField] + 1, [removeField]: Math.max(0, post[removeField] - 1) }).eq('id', postId)
      return 'changed'
    }
  } else {
    await supabase.from('post_votes').insert([{ post_id: postId, voter_email: voterEmail.toLowerCase(), vote_type: voteType }])
    const field = voteType === 'agree' ? 'agree_count' : 'disagree_count'
    const { data: post } = await supabase.from('posts').select(field).eq('id', postId).single()
    await supabase.from('posts').update({ [field]: post[field] + 1 }).eq('id', postId)
    return 'added'
  }
}

export async function pinPost(postId, pinned) {
  const { error } = await supabase.from('posts').update({ pinned }).eq('id', postId)
  if (error) throw error
  return true
}

export async function deletePost(postId) {
  await supabase.from('post_votes').delete().eq('post_id', postId)
  const { error } = await supabase.from('posts').delete().eq('id', postId)
  if (error) throw error
  return true
}

// ── FOLLOWS ────────────────────────────────────────────────────────────
export async function toggleFollow(followerEmail, followingUsername) {
  const { data: existing } = await supabase
    .from('follows')
    .select('*')
    .eq('follower_email', followerEmail.toLowerCase())
    .eq('following_username', followingUsername.toLowerCase())
    .single()

  if (existing) {
    await supabase.from('follows').delete().eq('id', existing.id)
    return { following: false }
  } else {
    await supabase.from('follows').insert([{ follower_email: followerEmail.toLowerCase(), following_username: followingUsername.toLowerCase() }])
    return { following: true }
  }
}

export async function getFollowData(email, username) {
  const [followersRes, followingRes, myFollowingRes] = await Promise.all([
    supabase.from('follows').select('follower_email').eq('following_username', username.toLowerCase()),
    supabase.from('follows').select('following_username').eq('follower_email', email.toLowerCase()),
    supabase.from('follows').select('following_username').eq('follower_email', email.toLowerCase())
  ])
  return {
    followers: followersRes.data?.length || 0,
    following: followingRes.data?.length || 0,
    myFollowing: myFollowingRes.data?.map(f => f.following_username) || []
  }
}

// ── NEWS ───────────────────────────────────────────────────────────────
export async function getLatestNews() {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()
  const { data, error } = await supabase
    .from('news')
    .select('*')
    .gte('created_at', oneHourAgo)
    .order('created_at', { ascending: false })
    .limit(8)
  if (error) throw error
  return data
}

export async function saveNews(newsItems) {
  await supabase.from('news').delete().lt('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
  const { data, error } = await supabase.from('news').insert(newsItems).select()
  if (error) throw error
  return data
}

// ── NOTIFICATIONS ──────────────────────────────────────────────────────
export async function getNotifications(email) {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_email', email.toLowerCase())
    .order('created_at', { ascending: false })
    .limit(20)
  if (error) throw error
  return data
}

export async function addNotification(email, { icon, text }) {
  const { error } = await supabase
    .from('notifications')
    .insert([{ user_email: email.toLowerCase(), icon, text }])
  if (error) throw error
  return true
}

export async function markNotificationsRead(email) {
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('user_email', email.toLowerCase())
  if (error) throw error
  return true
}
