export default function CustomSwitch({ checked, onChange }: { checked: boolean; onChange: () => void }) {
                    return (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onChange();
                        }}
                        className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-250 shrink-0 cursor-pointer relative flex items-center ${
                          checked ? 'bg-[#0F8A5F]' : 'bg-neutral-300 dark:bg-neutral-700'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-250 ${
                            checked ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    );
                  }
