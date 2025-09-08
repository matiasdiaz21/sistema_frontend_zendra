'use client'

import { Fragment } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import { X, LucideIcon } from 'lucide-react'
import { clsx } from 'clsx'

interface Tab {
  id: string
  name: string
  icon: LucideIcon | null
}

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
  activeTab: string
  onTabChange: (tabId: string) => void
  tabs: Tab[]
}

export default function Sidebar({ isOpen, onClose, activeTab, onTabChange, tabs }: SidebarProps) {
  return (
    <>
      {/* Mobile sidebar */}
      <Transition.Root show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50 lg:hidden" onClose={onClose}>
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-900/80" />
          </Transition.Child>

          <div className="fixed inset-0 flex">
            <Transition.Child
              as={Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-300 transform"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <Dialog.Panel className="relative mr-16 flex w-full max-w-xs flex-1">
                <div className="absolute left-full top-0 flex w-16 justify-center pt-5">
                  <button type="button" className="-m-2.5 p-2.5" onClick={onClose}>
                    <span className="sr-only">Close sidebar</span>
                    <X className="h-6 w-6 text-white" aria-hidden="true" />
                  </button>
                </div>
                <SidebarContent 
                  activeTab={activeTab} 
                  onTabChange={onTabChange} 
                  tabs={tabs}
                  onClose={onClose}
                />
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
        <SidebarContent 
          activeTab={activeTab} 
          onTabChange={onTabChange} 
          tabs={tabs}
        />
      </div>
    </>
  )
}

interface SidebarContentProps {
  activeTab: string
  onTabChange: (tabId: string) => void
  tabs: Tab[]
  onClose?: () => void
}

function SidebarContent({ activeTab, onTabChange, tabs, onClose }: SidebarContentProps) {
  const handleTabClick = (tabId: string) => {
    onTabChange(tabId)
    onClose?.()
  }

  return (
    <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white border-r border-gray-200 px-6 pb-4">
      <div className="flex h-16 shrink-0 items-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">CB</span>
          </div>
          <span className="text-lg font-semibold text-gray-900">Chatbot MVP</span>
        </div>
      </div>
      
      <nav className="flex flex-1 flex-col">
        <ul role="list" className="flex flex-1 flex-col gap-y-7">
          <li>
            <ul role="list" className="-mx-2 space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <li key={tab.id}>
                    <button
                      onClick={() => handleTabClick(tab.id)}
                      className={clsx(
                        activeTab === tab.id
                          ? 'bg-primary-50 text-primary-700'
                          : 'text-gray-700 hover:text-primary-700 hover:bg-gray-50',
                        'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold w-full'
                      )}
                    >
                      {Icon && (
                        <Icon
                          className={clsx(
                            activeTab === tab.id ? 'text-primary-700' : 'text-gray-400 group-hover:text-primary-700',
                            'h-6 w-6 shrink-0'
                          )}
                          aria-hidden="true"
                        />
                      )}
                      {tab.name}
                    </button>
                  </li>
                )
              })}
            </ul>
          </li>
          
          <li className="mt-auto">
            <div className="rounded-lg bg-gray-50 p-4">
              <h3 className="text-sm font-medium text-gray-900 mb-2">MVP Status</h3>
              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Backend:</span>
                  <span className="text-green-600">✓ Ready</span>
                </div>
                <div className="flex justify-between">
                  <span>Groq AI:</span>
                  <span className="text-green-600">✓ Connected</span>
                </div>
                <div className="flex justify-between">
                  <span>Shopify:</span>
                  <span className="text-yellow-600">⚠ Mock Data</span>
                </div>
                <div className="flex justify-between">
                  <span>Database:</span>
                  <span className="text-green-600">✓ MySQL</span>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </nav>
    </div>
  )
}
