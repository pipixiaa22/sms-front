import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface Contact {
  name: string
  phone: string
}

export const useContactsStore = defineStore('contacts', () => {
  const contacts = ref<Contact[]>(JSON.parse(localStorage.getItem('contacts') || '[]'))

  const setContacts = (list: Contact[]) => {
    contacts.value = list
    localStorage.setItem('contacts', JSON.stringify(list))
  }

  const addContacts = (list: Contact[]) => {
    const map = new Map<string, Contact>()
    contacts.value.forEach(c => map.set(c.phone, c))
    list.forEach(c => map.set(c.phone, c))
    setContacts(Array.from(map.values()))
  }

  const removeContact = (phone: string) => {
    setContacts(contacts.value.filter(c => c.phone !== phone))
  }

  return { contacts, setContacts, addContacts, removeContact }
})