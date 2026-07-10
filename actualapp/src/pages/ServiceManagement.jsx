import { useState } from 'react'
import { useData } from '../context/DataContext.jsx'
import { required, maxLen, duration as vDuration, runValidators } from '../lib/validation.js'
import Icon from '../components/Icon.jsx'
import Field from '../components/Field.jsx'
import Modal from '../components/Modal.jsx'
import { PriorityChip, OpenChip } from '../components/Chips.jsx'

const BLANK = { name: '', description: '', duration: '', priority: 'medium' }

function ServiceForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    const { errors, isValid } = runValidators({
      name: () => required(form.name, 'Service name') || maxLen(form.name, 100, 'Service name'),
      description: () => required(form.description, 'Description'),
      duration: () => vDuration(form.duration),
    })
    setErrors(errors)
    if (!isValid) return
    onSubmit({ ...form, duration: Number(form.duration) })
  }

  return (
    <form id="svc-form" className="stack" onSubmit={submit} noValidate>
      <Field
        label="Service name" name="name" placeholder="e.g. Academic Advising"
        value={form.name} onChange={set('name')} error={errors.name} maxLength={100} required
      />
      <Field
        as="textarea" label="Description" name="description"
        placeholder="What is this service for?"
        value={form.description} onChange={set('description')} error={errors.description} required
      />
      <div className="grid-2" style={{ gap: 16 }}>
        <Field
          label="Expected duration (minutes)" name="duration" type="number" inputMode="numeric"
          min="1" placeholder="15"
          value={form.duration} onChange={set('duration')} error={errors.duration} required
        />
        <Field
          as="select" label="Priority level" name="priority"
          value={form.priority} onChange={set('priority')} required
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </Field>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn--primary">Save service</button>
      </div>
    </form>
  )
}

export default function ServiceManagement() {
  const { services, addService, updateService, toggleServiceOpen, queueLength } = useData()
  const [editing, setEditing] = useState(null) // 'new' | service object | null

  const closeForm = () => setEditing(null)
  const handleSubmit = (data) => {
    if (editing === 'new') addService(data)
    else updateService(editing.id, data)
    closeForm()
  }

  return (
    <div className="page">
      <div className="page-head">
        <div className="page-title">
          <span className="eyebrow">Configure</span>
          <h1>Service management</h1>
          <p className="lede">Create and edit the services people can queue for.</p>
        </div>
        <button className="btn btn--primary" onClick={() => setEditing('new')}>
          <Icon name="plus" size={18} /> Create service
        </button>
      </div>

      <div className="grid-2">
        {services.map((s) => (
          <div key={s.id} className="svc">
            <div className="svc__top">
              <div className="cluster" style={{ gap: 12 }}>
                <div className="svc__icon"><Icon name={s.icon} size={20} /></div>
                <div>
                  <div className="svc__name">{s.name}</div>
                  <div className="cluster" style={{ gap: 8, marginTop: 4 }}>
                    <OpenChip open={s.isOpen} />
                    <PriorityChip priority={s.priority} />
                  </div>
                </div>
              </div>
            </div>

            <p className="svc__desc">{s.description}</p>

            <div className="svc__meta">
              <div className="svc__metric">
                <span className="svc__metric-num">{s.duration}m</span>
                <span className="svc__metric-label">Duration</span>
              </div>
              <div className="svc__metric">
                <span className="svc__metric-num">{queueLength(s.id)}</span>
                <span className="svc__metric-label">In line</span>
              </div>
            </div>

            <div className="svc__foot">
              <button className={`btn btn--sm ${s.isOpen ? 'btn--ghost' : 'btn--ghost'}`} onClick={() => toggleServiceOpen(s.id)}>
                <Icon name="power" size={15} /> {s.isOpen ? 'Close queue' : 'Open queue'}
              </button>
              <button className="btn btn--ghost btn--sm" onClick={() => setEditing(s)}>
                <Icon name="edit" size={15} /> Edit
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <Modal
          title={editing === 'new' ? 'Create service' : `Edit ${editing.name}`}
          onClose={closeForm}
        >
          <ServiceForm
            initial={editing === 'new' ? BLANK : {
              name: editing.name, description: editing.description,
              duration: String(editing.duration), priority: editing.priority,
            }}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        </Modal>
      )}
    </div>
  )
}
