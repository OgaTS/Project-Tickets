const IngresoTickets = ({ setIsModalOpen, guardarTicket, form, handleChange, ticketEditando }) => {
    return(
        <>
            <div className="fixed inset-0 bg-white/30 bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">
                
                <div className="bg-blue-600 p-4 flex justify-between items-center">
                    <h2 className="text-white font-bold text-lg">
                        {ticketEditando ? '✏️ Editar Ticket' : 'Nuevo Ticket de Trabajo'}
                    </h2>
                    <button 
                        onClick={() => setIsModalOpen(false)}
                        className="text-white hover:text-gray-200 text-2xl"
                    >
                    &times;
                    </button>
                </div>

                <form onSubmit={guardarTicket} className="p-6 space-y-4">
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Problema</label>
                        <input name="titulo" value={form.titulo} onChange={handleChange} placeholder="Ej: Error en servidor" className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Solicitante</label>
                        <input name="solicitante" value={form.solicitante} onChange={handleChange} placeholder="Ej: Jorge Pacheco V." className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                        <textarea name="descripcion" value={form.descripcion} onChange={handleChange} placeholder="Detalla lo que sucede..." rows="4" className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button 
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-200 transition"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit"
                            className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 shadow-md transition"
                        >
                            {ticketEditando ? 'Guardar Cambios' : 'Guardar Ticket'}
                        </button>
                    </div>
                </form>
                </div>
            </div>
        </>
    )
}

export default IngresoTickets;