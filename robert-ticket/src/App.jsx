import { useEffect, useState } from 'react';
import { supabase } from './lib/supabaseClient'; // Importamos la conexión
import IngresoTickets from './componentes/IngresoTickets';
import Header from './componentes/Header';
import Boton from './componentes/Boton';
import * as XLSX from 'xlsx';

const App = () => {
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState({ titulo: '', descripcion: '', solicitante: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fechaFiltro, setFechaFiltro] = useState('');
  const [fechaVista, setFechaVista] = useState(new Date());

  const [ticketEditando, setTicketEditando] = useState(null);

  const cambiarDiaVista = (dias) => {
    const nuevaFecha = new Date(fechaVista);
    nuevaFecha.setDate(nuevaFecha.getDate() + dias);
    setFechaVista(nuevaFecha);
  };

  // Conversion de fecha ej: 26-03-2026
  const fechaVistaFormateada = fechaVista.toLocaleDateString('es-CL').split(',')[0];
  

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Carga de tickets al iniciar
  useEffect(() => {
    getTickets();
  }, []);

  async function getTickets() {
    const { data } = await supabase
      .from('tickets')
      .select('*')
      .order('id', { ascending: false });
    if (data) setTickets(data);
  }

  // modal NUEVO ticket
  const abrirModalNuevo = () => {
    setForm({ titulo: '', descripcion: '', solicitante: '' });
    setTicketEditando(null);
    setIsModalOpen(true);
  };

  // modal EDITAR ticket
  const abrirModalEditar = (ticket) => {
    setForm({
      titulo: ticket.titulo,
      descripcion: ticket.descripcion,
      solicitante: ticket.solicitante
    });
    setTicketEditando(ticket.id);
    setIsModalOpen(true);
  };

  // Guardar (Sirve para Crear y para Editar)
  const guardarTicket = async (e) => {
    e.preventDefault();

    if (ticketEditando) {
      // --- MODO EDICIÓN ---
      const { error } = await supabase
        .from('tickets')
        .update({
          titulo: form.titulo,
          descripcion: form.descripcion,
          solicitante: form.solicitante
        })
        .eq('id', ticketEditando);

      if (!error) {
        setTickets(tickets.map(t => 
          t.id === ticketEditando 
            ? { ...t, titulo: form.titulo, descripcion: form.descripcion, solicitante: form.solicitante } 
            : t
        ));
      }
    } else {
      // --- MODO CREACIÓN ---
      const nuevoTicket = {
        titulo: form.titulo,
        descripcion: form.descripcion,
        solicitante: form.solicitante,
        estado: 'Pendiente',
        fechaCreacion: new Date().toLocaleString('es-CL', { hour12: false }),
      };

      const { data, error } = await supabase
        .from('tickets')
        .insert([nuevoTicket])
        .select();

      if (!error) {
        setTickets([data[0], ...tickets]);
      }
    }
    setForm({ titulo: '', descripcion: '', solicitante: '' });
    setTicketEditando(null);
    setIsModalOpen(false);
  };

  // Cambiar Estado 
  const alternarEstadoTicket = async (id, estadoActual) => {
    const esSolucionado = estadoActual === 'Solucionado';
    const nuevoEstado = esSolucionado ? 'Pendiente' : 'Solucionado';
    const nuevaFecha = esSolucionado ? null : new Date().toLocaleString('es-CL', { hour12: false });

    const { error } = await supabase
      .from('tickets')
      .update({ estado: nuevoEstado, fechaSolucion: nuevaFecha })
      .eq('id', id);

    if (!error) {
      setTickets(tickets.map(t => 
        t.id === id ? { ...t, estado: nuevoEstado, fechaSolucion: nuevaFecha } : t
      ));
    }
  };

  // Eliminar
  const eliminarTicket = async (id) => {
    const eliminar = window.confirm('¿Desea eliminar este ticket?')

    if(eliminar){
      const { error } = await supabase
        .from('tickets')
        .delete()
        .eq('id', id);

      if (!error) {
        setTickets(tickets.filter(t => t.id !== id));
      }
    }else{
      return;
    }
  };

  const descargarExcel = () => {
  
    let ticketsADescargar = tickets;

    if (fechaFiltro) {
      const [año, mes, dia] = fechaFiltro.split('-');
      const fechaFormateada = `${dia}-${mes}-${año}`;
      ticketsADescargar = tickets.filter(t => t.fechaCreacion.includes(fechaFormateada));
    }

    if (ticketsADescargar.length === 0) {
      alert("No hay tickets registrados en esa fecha.");
      return;
    }

    const datosParaExcel = ticketsADescargar.map(t => ({
      "ID del Ticket": t.id,
      "Título del Problema": t.titulo,
      "Descripción Detallada": t.descripcion,
      "Solicitado Por": t.solicitante,
      "Estado Actual": t.estado,
      "Fecha de Creación": t.fechaCreacion,
      "Fecha de Solución": t.fechaSolucion || 'Pendiente'
    }));

    const worksheet = XLSX.utils.json_to_sheet(datosParaExcel);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Tickets_Reporte");

    worksheet['!cols'] = [
      { wch: 15 }, // ID
      { wch: 35 }, // Título
      { wch: 60 }, // Descripción (Más ancha)
      { wch: 25 }, // Solicitante
      { wch: 15 }, // Estado
      { wch: 22 }, // Fecha Creación
      { wch: 22 }  // Fecha Solución
    ];

    let nombreArchivo = 'Reporte_Tickets_Historico.xlsx';

    if (fechaFiltro) {
      const [año, mes, dia] = fechaFiltro.split('-');
      nombreArchivo = `${dia}-${mes}-${año}.xlsx`; 
    }
    
    XLSX.writeFile(workbook, nombreArchivo);
  };

  // Filtrar los dias seleccionado
  const ticketsDelDia = tickets.filter(t => t.fechaCreacion.includes(fechaVistaFormateada));

  // Separar en dos arreglos diferentes
  const pendientes = ticketsDelDia.filter(t => t.estado === 'Pendiente');
  const solucionados = ticketsDelDia.filter(t => t.estado === 'Solucionado');

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      {/* HEADER */}
      <Header />

      <div className="max-w-4xl mx-auto p-6 flex justify-between items-center">
        <Boton 
          onClick={abrirModalNuevo}
          className='bg-blue-500 text-white hover:bg-blue-600 '
        >
          + Generar nuevo ticket
        </Boton>

        {/* Zona de Descarga con Filtro */}
        <div className="flex items-center gap-3">
          <input 
            type="date" 
            value={fechaFiltro}
            onChange={(e) => setFechaFiltro(e.target.value)}
            className="p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-gray-800 outline-none cursor-pointer"
            title="Seleccionar fecha para descargar"
          />
          <Boton onClick={descargarExcel} className="bg-gray-800 text-white hover:bg-black flex items-center gap-2 ">
            Descargar Reporte 📊
          </Boton>
        </div>
      </div>

      <main className="max-w-4xl mx-auto p-6">
        {/* MODAL / POP-UP */}
        {isModalOpen && ( 
          <IngresoTickets 
            setIsModalOpen={setIsModalOpen} 
            guardarTicket={guardarTicket}  
            form={form} 
            handleChange={handleChange} 
            ticketEditando={ticketEditando} 
          /> 
        )}

        {/* LISTADO DE TICKETS */}
        {/* NAVEGADOR DE DÍAS */}
        <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-md mb-6">
          <Boton 
            onClick={() => cambiarDiaVista(-1)} 
            className="bg-gray-200 hover:bg-gray-300 text-gray-800"
          >
            ⬅️ Día Anterior
          </Boton>
          
          <h2 className="text-xl font-bold text-gray-800">
            Tickets del {fechaVistaFormateada}
          </h2>

          <Boton 
            onClick={() => cambiarDiaVista(1)} 
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 "
          >
            Día Siguiente ➡️
          </Boton>
        </div>

        {/* LISTADO DE TICKETS EN 2 COLUMNAS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* COLUMNA 1: PENDIENTES */}
          <div className="bg-gray-50 p-4 rounded-lg border-t-4 border-yellow-500 shadow-inner">
            <h3 className="text-xl font-bold text-yellow-700 mb-4 flex justify-between">
              Pendientes <span className="bg-yellow-200 text-yellow-800 px-3 py-1 rounded-full text-sm">{pendientes.length}</span>
            </h3>
            
            {pendientes.length === 0 && <p className="text-gray-500 italic text-center py-4">No hay tareas pendientes hoy.</p>}
            
            <div className="space-y-4">
              {pendientes.map((ticket) => (
                <div key={ticket.id} className="p-4 rounded-lg shadow bg-white border-l-4 border-yellow-500">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-bold text-gray-900 leading-tight">{ticket.titulo}</h4>
                      <p className="text-xs text-gray-500 mb-1">{ticket.solicitante}</p>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-3">{ticket.descripcion}</p>
                  
                  <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-100">
                    <span className="text-xs text-gray-400">{ticket.fechaCreacion.split(' ')[1] || ticket.fechaCreacion}</span>
                    <div className="flex gap-2">
                      <button onClick={() => alternarEstadoTicket(ticket.id, ticket.estado)} className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600">
                        Marcar Listo
                      </button>
                      <button onClick={() => abrirModalEditar(ticket)} className="text-xs text-blue-500 hover:text-blue-700 underline font-semibold">
                        Editar
                      </button>
                      <button onClick={() => eliminarTicket(ticket.id)} className="text-xs text-red-500 hover:text-red-700 underline">
                        Borrar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* COLUMNA 2: SOLUCIONADOS */}
          <div className="bg-gray-50 p-4 rounded-lg border-t-4 border-green-500 shadow-inner">
            <h3 className="text-xl font-bold text-green-700 mb-4 flex justify-between">
              Solucionados <span className="bg-green-200 text-green-800 px-3 py-1 rounded-full text-sm">{solucionados.length}</span>
            </h3>
            
            {solucionados.length === 0 && <p className="text-gray-500 italic text-center py-4">No hay tickets solucionados aún.</p>}
            
            <div className="space-y-4">
              {solucionados.map((ticket) => (
                <div key={ticket.id} className="p-4 rounded-lg shadow bg-white border-l-4 border-green-500 opacity-80 hover:opacity-100 transition">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-bold text-gray-900 leading-tight ">{ticket.titulo}</h4>
                      <p className="text-xs text-gray-500 mb-1">{ticket.solicitante}</p>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-3">{ticket.descripcion}</p>
                  
                  <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-100">
                    <span className="text-xs text-green-600 italic">Listo a las: {ticket.fechaSolucion?.split(' ')[1] || ticket.fechaSolucion}</span>
                    <div className="flex gap-2">
                      <button onClick={() => alternarEstadoTicket(ticket.id, ticket.estado)} className="text-xs bg-gray-500 text-white px-2 py-1 rounded hover:bg-gray-600">
                        Reabrir
                      </button>
                      <button onClick={() => abrirModalEditar(ticket)} className="text-xs text-blue-500 hover:text-blue-700 underline font-semibold">
                        Editar
                      </button>
                      <button onClick={() => eliminarTicket(ticket.id)} className="text-xs text-red-500 hover:text-red-700 underline">
                        Borrar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;