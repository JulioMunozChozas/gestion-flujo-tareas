import { EventEmitter, Injectable } from '@angular/core';

export interface Tarea {
  id: number | string;
  nombre: string;
  descripcion?: string;
  prioridad?: string;
  estado: 'ToDo' | 'Doing' | 'Done'; // o 'Pendiente' | 'En proceso' | 'Completada'
  progreso: number;
  fechaLimite?: string;
  categoria?: string;
  observaciones?: string;
  fechaCreacion?: string;
  fechaActualizacion?: string;
}

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  listaTareas: any[] = [];
  tareaSeleccionada: any = null;

  // Variable para el diseño del modal de las opciones para mover la tarea
  modalOpcionesMoverTarea = false;

  // Avisa a ToDo cuando se añade una tarea
  nuevaTarea = new EventEmitter<void>();



  /* Carga solo las tareas cuyo estado sea 'ToDo' o sin haberle asignado ningún estado anteriormente */
  mostrarTareas() {
    const tareas = this.obtenerTareas() || [];

    // Filtramos las tareas pendientes para mostrarlas en la vista
    return tareas.filter(
      (tarea: any) => !tarea.estado || tarea.estado === 'ToDo'|| tarea.estado === 'Pendiente'
    );
  }


  /* Mostramos todas las tareas */
  obtenerTareas(): any[] {
    console.log("Tareas mostradas:", this.listaTareas); // comprobación en forma de mensaje por consola
    return this.listaTareas;
  }


  /* Añadimos nueva tarea a través de servicio */
  aniadirTarea(nuevaTarea: any) {
    if(!nuevaTarea.estado)
      nuevaTarea.estado = 'ToDo';

    this.listaTareas.push(nuevaTarea);
    console.log("Tarea " + nuevaTarea.nombre + " añadida correctamente (en servicio)");

    // Avisa de que hay tarea nueva para actualizar la vista
    this.nuevaTarea.emit();
  }

  /* Editamos la tarea seleccionada a través de servicio */
  editarTarea(tareaActual: any) {
    const tareaSeleccionada = this.listaTareas.findIndex(tarea => tarea.id === tareaActual.id);

    if (tareaSeleccionada !== -1) {
      this.listaTareas[tareaSeleccionada] = tareaActual;// editamos la tarea seleccionada
      this.listaTareas = [...this.listaTareas];// recargamos las tareas nuevamente
      console.log('Tarea '+tareaActual.nombre+' editada correctamente');// mensaje de tarea editada correctamente mostrado
    }
  }

  /* Eliminamos la tarea a través de servicio */
  eliminarTarea(tareaActualSeleccionada: any) {
    try{
      this.listaTareas = this.listaTareas.filter(tarea => tarea !== tareaActualSeleccionada);// acción de eliminar la tarea
      console.log("Tarea "+tareaActualSeleccionada.nombre+" eliminada correctamente");
    }
    catch(error){
      console.error("Error producido al elimina la tarea "+tareaActualSeleccionada.nombre);
    }
  }


  /* Para limpiar el historial de las tareas */
  limpiarHistorialTareas() {
    this.listaTareas = [];// para eliminar todas las tareas directamente (Limpiar Historial)
    console.log("Todas las tareas se han eliminado correctamente");
  }


  /* Para modificar el estado de cualquier tarea */
  cambiarEstadoTarea(idTarea: number | string, nuevoEstado: 'ToDo' | 'Doing' | 'Done'): void {
    console.warn("ID recibido para buscar:", idTarea);
    console.warn("Contenido actual de listaTareas:", this.listaTareas);
    const tarea = this.listaTareas.find(t => t.id == idTarea);

    if (tarea) {
        tarea.estado = nuevoEstado;
        tarea.fechaActualizacion = new Date().toISOString();
        // Regla de negocio opcional: Si se completa, el progreso pasa automáticamente al 100%
        if (nuevoEstado === 'Done')
          tarea.progreso = 100;

      console.log("Tarea "+tarea.nombre+" movida exitosamente a "+nuevoEstado);
    }
  }
}
