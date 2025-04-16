import React from 'react'

export default function SectionContacts() {
  const contacts = [
    { role: "Property Manager", name: "John Doe" },
    { role: "Notary", name: "John Doe" },
    { role: "Realtor", name: "John Doe" },
  ];

  return (
    <section>
      <h2 className="font-semibold text-lg mb-4">Contacts</h2>
      <div className="grid grid-cols-2 max-w-md">
        <div className="space-y-2 text-[#222]">
          {contacts.map((c, i) => (
            <div key={i} className="text-sm">{c.role}</div>
          ))}
        </div>
        <div className="space-y-2 text-[#222]">
          {contacts.map((c, i) => (
            <div key={i} className="text-sm">{c.name}</div>
          ))}
        </div>
      </div>
    </section>
  )
}
