import React, { FC } from 'react'

interface ISectionContacts {
  realtorContact: string;
  notaryContact: string;
  propertyManagerContact: string;
}

const SectionContacts: FC<ISectionContacts> = ({ realtorContact, notaryContact, propertyManagerContact }) => {
  return (
    <section>
      <h2 className="font-semibold text-lg mb-4">Contacts</h2>
      <div className="grid grid-cols-2 md:max-w-md">
        <div className="space-y-2 text-foreground">
          <div className="text-sm">Property Owner</div>
          <div className="text-sm">Notary</div>
          <div className="text-sm">Property Manager</div>
        </div>
        <div className="space-y-2 text-foreground">
          <div className="text-sm">{realtorContact}</div>
          <div className="text-sm">{notaryContact}</div>
          <div className="text-sm">{propertyManagerContact}</div>
        </div>
      </div>
    </section>
  )
}

export default SectionContacts;
