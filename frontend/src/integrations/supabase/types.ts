export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      aceite_invalidacoes: {
        Row: {
          aceite_id: string
          id: string
          invalidado_em: string
          invalidado_por: string
          motivo_codigo: string
          observacao: string
        }
        Insert: {
          aceite_id: string
          id?: string
          invalidado_em?: string
          invalidado_por: string
          motivo_codigo: string
          observacao: string
        }
        Update: {
          aceite_id?: string
          id?: string
          invalidado_em?: string
          invalidado_por?: string
          motivo_codigo?: string
          observacao?: string
        }
        Relationships: [
          {
            foreignKeyName: "aceite_invalidacoes_aceite_id_fkey"
            columns: ["aceite_id"]
            isOneToOne: true
            referencedRelation: "aceites_epi"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aceite_invalidacoes_invalidado_por_fkey"
            columns: ["invalidado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      aceites_epi: {
        Row: {
          assinado_em_dispositivo: string | null
          assinatura_arquivo: string | null
          assinatura_hash: string | null
          client_operation_id: string | null
          confirmado_por: string
          id: string
          integrity_hmac: string
          integrity_key_version: number
          integrity_payload_version: string
          ip: string | null
          metadados: Json
          protocolo: string
          registrado_em_servidor: string
          retirada_id: string
          selado_em: string
          selado_origem: string
          snapshot: Json
          snapshot_hash: string
          termo_texto: string
          termo_versao: string
          user_agent: string | null
        }
        Insert: {
          assinado_em_dispositivo?: string | null
          assinatura_arquivo?: string | null
          assinatura_hash?: string | null
          client_operation_id?: string | null
          confirmado_por: string
          id?: string
          integrity_hmac: string
          integrity_key_version?: number
          integrity_payload_version?: string
          ip?: string | null
          metadados?: Json
          protocolo: string
          registrado_em_servidor?: string
          retirada_id: string
          selado_em?: string
          selado_origem?: string
          snapshot: Json
          snapshot_hash: string
          termo_texto: string
          termo_versao: string
          user_agent?: string | null
        }
        Update: {
          assinado_em_dispositivo?: string | null
          assinatura_arquivo?: string | null
          assinatura_hash?: string | null
          client_operation_id?: string | null
          confirmado_por?: string
          id?: string
          integrity_hmac?: string
          integrity_key_version?: number
          integrity_payload_version?: string
          ip?: string | null
          metadados?: Json
          protocolo?: string
          registrado_em_servidor?: string
          retirada_id?: string
          selado_em?: string
          selado_origem?: string
          snapshot?: Json
          snapshot_hash?: string
          termo_texto?: string
          termo_versao?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "aceites_epi_confirmado_por_fkey"
            columns: ["confirmado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aceites_epi_retirada_id_fkey"
            columns: ["retirada_id"]
            isOneToOne: true
            referencedRelation: "retiradas"
            referencedColumns: ["id"]
          },
        ]
      }
      biometria_cadastros: {
        Row: {
          colaborador_id: string
          created_at: string
          habilitado_em: string
          habilitado_por: string
          id: string
          metadados: Json
          provedor: string
          provider_subject_id: string | null
          revogado_em: string | null
          revogado_por: string | null
          status: string
        }
        Insert: {
          colaborador_id: string
          created_at?: string
          habilitado_em?: string
          habilitado_por: string
          id?: string
          metadados?: Json
          provedor?: string
          provider_subject_id?: string | null
          revogado_em?: string | null
          revogado_por?: string | null
          status?: string
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          habilitado_em?: string
          habilitado_por?: string
          id?: string
          metadados?: Json
          provedor?: string
          provider_subject_id?: string | null
          revogado_em?: string | null
          revogado_por?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "biometria_cadastros_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: true
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "biometria_cadastros_habilitado_por_fkey"
            columns: ["habilitado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "biometria_cadastros_revogado_por_fkey"
            columns: ["revogado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      biometria_config: {
        Row: {
          exigir_para_aceite: boolean
          exigir_prova_vida: boolean
          id: number
          modo: string
          provedor: string
          updated_at: string
          updated_by: string | null
          validade_verificacao_segundos: number
        }
        Insert: {
          exigir_para_aceite?: boolean
          exigir_prova_vida?: boolean
          id?: number
          modo?: string
          provedor?: string
          updated_at?: string
          updated_by?: string | null
          validade_verificacao_segundos?: number
        }
        Update: {
          exigir_para_aceite?: boolean
          exigir_prova_vida?: boolean
          id?: number
          modo?: string
          provedor?: string
          updated_at?: string
          updated_by?: string | null
          validade_verificacao_segundos?: number
        }
        Relationships: [
          {
            foreignKeyName: "biometria_config_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      biometria_verificacoes: {
        Row: {
          cadastro_id: string | null
          capturado_em: string
          colaborador_id: string
          id: string
          integrity_hmac: string
          integrity_key_version: number
          integrity_payload_version: string
          match_resultado: string
          metadados: Json
          modo: string
          prova_vida_resultado: string
          provedor: string
          provider_transaction_id: string | null
          registrado_em: string
          resultado: string
          retirada_id: string
          score: number | null
          threshold: number | null
          usuario_id: string
          valido_ate: string
        }
        Insert: {
          cadastro_id?: string | null
          capturado_em: string
          colaborador_id: string
          id?: string
          integrity_hmac?: string
          integrity_key_version?: number
          integrity_payload_version?: string
          match_resultado?: string
          metadados?: Json
          modo: string
          prova_vida_resultado?: string
          provedor: string
          provider_transaction_id?: string | null
          registrado_em?: string
          resultado: string
          retirada_id: string
          score?: number | null
          threshold?: number | null
          usuario_id: string
          valido_ate: string
        }
        Update: {
          cadastro_id?: string | null
          capturado_em?: string
          colaborador_id?: string
          id?: string
          integrity_hmac?: string
          integrity_key_version?: number
          integrity_payload_version?: string
          match_resultado?: string
          metadados?: Json
          modo?: string
          prova_vida_resultado?: string
          provedor?: string
          provider_transaction_id?: string | null
          registrado_em?: string
          resultado?: string
          retirada_id?: string
          score?: number | null
          threshold?: number | null
          usuario_id?: string
          valido_ate?: string
        }
        Relationships: [
          {
            foreignKeyName: "biometria_verificacoes_cadastro_id_fkey"
            columns: ["cadastro_id"]
            isOneToOne: false
            referencedRelation: "biometria_cadastros"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "biometria_verificacoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "biometria_verificacoes_retirada_id_fkey"
            columns: ["retirada_id"]
            isOneToOne: false
            referencedRelation: "retiradas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "biometria_verificacoes_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      biometria_vinculos_aceite: {
        Row: {
          aceite_id: string
          integrity_hmac: string
          integrity_key_version: number
          integrity_payload_version: string
          verificacao_id: string
          vinculado_em: string
        }
        Insert: {
          aceite_id: string
          integrity_hmac?: string
          integrity_key_version?: number
          integrity_payload_version?: string
          verificacao_id: string
          vinculado_em?: string
        }
        Update: {
          aceite_id?: string
          integrity_hmac?: string
          integrity_key_version?: number
          integrity_payload_version?: string
          verificacao_id?: string
          vinculado_em?: string
        }
        Relationships: [
          {
            foreignKeyName: "biometria_vinculos_aceite_aceite_id_fkey"
            columns: ["aceite_id"]
            isOneToOne: true
            referencedRelation: "aceites_epi"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "biometria_vinculos_aceite_verificacao_id_fkey"
            columns: ["verificacao_id"]
            isOneToOne: true
            referencedRelation: "biometria_verificacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      catalogo_epi_sigob: {
        Row: {
          ativo: boolean
          ca: string | null
          codigo_item: string
          descricao_item: string
          sincronizado_em: string
        }
        Insert: {
          ativo?: boolean
          ca?: string | null
          codigo_item: string
          descricao_item: string
          sincronizado_em?: string
        }
        Update: {
          ativo?: boolean
          ca?: string | null
          codigo_item?: string
          descricao_item?: string
          sincronizado_em?: string
        }
        Relationships: []
      }
      colaboradores: {
        Row: {
          ativo: boolean
          cc: string | null
          created_at: string
          funcao: string | null
          id: string
          nome: string
          obra_id: string | null
          re: string
          telefone: string | null
          updated_at: string
        }
        Insert: {
          ativo?: boolean
          cc?: string | null
          created_at?: string
          funcao?: string | null
          id?: string
          nome: string
          obra_id?: string | null
          re: string
          telefone?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cc?: string | null
          created_at?: string
          funcao?: string | null
          id?: string
          nome?: string
          obra_id?: string | null
          re?: string
          telefone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "colaboradores_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      contingencia_documentos: {
        Row: {
          anexado_em: string
          anexado_por: string
          arquivo_nome: string
          arquivo_path: string
          arquivo_sha256: string
          id: string
          mime_type: string
          retirada_id: string
          solicitacao_id: string
          tamanho_bytes: number
          tipo_evidencia: string
        }
        Insert: {
          anexado_em?: string
          anexado_por: string
          arquivo_nome: string
          arquivo_path: string
          arquivo_sha256: string
          id?: string
          mime_type: string
          retirada_id: string
          solicitacao_id: string
          tamanho_bytes: number
          tipo_evidencia?: string
        }
        Update: {
          anexado_em?: string
          anexado_por?: string
          arquivo_nome?: string
          arquivo_path?: string
          arquivo_sha256?: string
          id?: string
          mime_type?: string
          retirada_id?: string
          solicitacao_id?: string
          tamanho_bytes?: number
          tipo_evidencia?: string
        }
        Relationships: [
          {
            foreignKeyName: "contingencia_documentos_anexado_por_fkey"
            columns: ["anexado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contingencia_documentos_retirada_id_fkey"
            columns: ["retirada_id"]
            isOneToOne: true
            referencedRelation: "retiradas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contingencia_documentos_solicitacao_id_fkey"
            columns: ["solicitacao_id"]
            isOneToOne: true
            referencedRelation: "solicitacoes_epi"
            referencedColumns: ["id"]
          },
        ]
      }
      documento_epi_aceites: {
        Row: {
          aceite_id: string
          documento_id: string
        }
        Insert: {
          aceite_id: string
          documento_id: string
        }
        Update: {
          aceite_id?: string
          documento_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documento_epi_aceites_aceite_id_fkey"
            columns: ["aceite_id"]
            isOneToOne: false
            referencedRelation: "aceites_epi"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documento_epi_aceites_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos_epi_emitidos"
            referencedColumns: ["id"]
          },
        ]
      }
      documento_epi_retiradas: {
        Row: {
          documento_id: string
          retirada_id: string
        }
        Insert: {
          documento_id: string
          retirada_id: string
        }
        Update: {
          documento_id?: string
          retirada_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documento_epi_retiradas_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos_epi_emitidos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documento_epi_retiradas_retirada_id_fkey"
            columns: ["retirada_id"]
            isOneToOne: false
            referencedRelation: "retiradas"
            referencedColumns: ["id"]
          },
        ]
      }
      documentos: {
        Row: {
          arquivo_final: string | null
          arquivo_original: string | null
          colaborador_id: string
          concluido_em: string | null
          confirmado_almoxarife_em: string | null
          confirmado_almoxarife_por: string | null
          confirmado_colaborador_em: string | null
          created_at: string
          hash_final: string | null
          hash_original: string | null
          id: string
          lote_id: string
          motivo_divergencia: string | null
          protocolo: string | null
          status: Database["public"]["Enums"]["documento_status"]
          token_expira_em: string | null
          token_hash: string | null
        }
        Insert: {
          arquivo_final?: string | null
          arquivo_original?: string | null
          colaborador_id: string
          concluido_em?: string | null
          confirmado_almoxarife_em?: string | null
          confirmado_almoxarife_por?: string | null
          confirmado_colaborador_em?: string | null
          created_at?: string
          hash_final?: string | null
          hash_original?: string | null
          id?: string
          lote_id: string
          motivo_divergencia?: string | null
          protocolo?: string | null
          status?: Database["public"]["Enums"]["documento_status"]
          token_expira_em?: string | null
          token_hash?: string | null
        }
        Update: {
          arquivo_final?: string | null
          arquivo_original?: string | null
          colaborador_id?: string
          concluido_em?: string | null
          confirmado_almoxarife_em?: string | null
          confirmado_almoxarife_por?: string | null
          confirmado_colaborador_em?: string | null
          created_at?: string
          hash_final?: string | null
          hash_original?: string | null
          id?: string
          lote_id?: string
          motivo_divergencia?: string | null
          protocolo?: string | null
          status?: Database["public"]["Enums"]["documento_status"]
          token_expira_em?: string | null
          token_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documentos_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_confirmado_almoxarife_por_fkey"
            columns: ["confirmado_almoxarife_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
        ]
      }
      documentos_epi_emitidos: {
        Row: {
          colaborador_id: string
          conteudo: Json
          gerado_em: string
          gerado_por: string
          hash_documento: string
          id: string
          integrity_hmac: string
          integrity_key_version: number
          periodo_fim: string | null
          periodo_inicio: string | null
          protocolo: string
          status: string
          tipo: string
        }
        Insert: {
          colaborador_id: string
          conteudo: Json
          gerado_em?: string
          gerado_por: string
          hash_documento: string
          id?: string
          integrity_hmac: string
          integrity_key_version: number
          periodo_fim?: string | null
          periodo_inicio?: string | null
          protocolo: string
          status?: string
          tipo: string
        }
        Update: {
          colaborador_id?: string
          conteudo?: Json
          gerado_em?: string
          gerado_por?: string
          hash_documento?: string
          id?: string
          integrity_hmac?: string
          integrity_key_version?: number
          periodo_fim?: string | null
          periodo_inicio?: string | null
          protocolo?: string
          status?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "documentos_epi_emitidos_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_epi_emitidos_gerado_por_fkey"
            columns: ["gerado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      epi_periodicidades: {
        Row: {
          ativo: boolean
          codigo_item: string
          descricao_item: string
          severidade_1_dias: number
          severidade_2_dias: number
          severidade_3_dias: number
          severidade_4_dias: number
          severidade_5_dias: number
          updated_at: string
        }
        Insert: {
          ativo?: boolean
          codigo_item: string
          descricao_item: string
          severidade_1_dias: number
          severidade_2_dias: number
          severidade_3_dias: number
          severidade_4_dias: number
          severidade_5_dias: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          codigo_item?: string
          descricao_item?: string
          severidade_1_dias?: number
          severidade_2_dias?: number
          severidade_3_dias?: number
          severidade_4_dias?: number
          severidade_5_dias?: number
          updated_at?: string
        }
        Relationships: []
      }
      eventos_aceite: {
        Row: {
          aceite_id: string | null
          dados_adicionais: Json
          data_hora: string
          id: string
          retirada_id: string
          tipo_evento: string
          usuario_id: string | null
        }
        Insert: {
          aceite_id?: string | null
          dados_adicionais?: Json
          data_hora?: string
          id?: string
          retirada_id: string
          tipo_evento: string
          usuario_id?: string | null
        }
        Update: {
          aceite_id?: string | null
          dados_adicionais?: Json
          data_hora?: string
          id?: string
          retirada_id?: string
          tipo_evento?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "eventos_aceite_aceite_id_fkey"
            columns: ["aceite_id"]
            isOneToOne: false
            referencedRelation: "aceites_epi"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_aceite_retirada_id_fkey"
            columns: ["retirada_id"]
            isOneToOne: false
            referencedRelation: "retiradas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_aceite_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      eventos_documento: {
        Row: {
          dados_adicionais: Json | null
          data_hora: string
          documento_id: string
          id: string
          ip: string | null
          tipo_evento: string
          user_agent: string | null
          usuario_id: string | null
        }
        Insert: {
          dados_adicionais?: Json | null
          data_hora?: string
          documento_id: string
          id?: string
          ip?: string | null
          tipo_evento: string
          user_agent?: string | null
          usuario_id?: string | null
        }
        Update: {
          dados_adicionais?: Json | null
          data_hora?: string
          documento_id?: string
          id?: string
          ip?: string | null
          tipo_evento?: string
          user_agent?: string | null
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "eventos_documento_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_documento_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lotes: {
        Row: {
          created_at: string
          criado_por: string | null
          id: string
          nome: string
          obra_id: string
          referencia: string
          status: Database["public"]["Enums"]["lote_status"]
        }
        Insert: {
          created_at?: string
          criado_por?: string | null
          id?: string
          nome: string
          obra_id: string
          referencia?: string
          status?: Database["public"]["Enums"]["lote_status"]
        }
        Update: {
          created_at?: string
          criado_por?: string | null
          id?: string
          nome?: string
          obra_id?: string
          referencia?: string
          status?: Database["public"]["Enums"]["lote_status"]
        }
        Relationships: [
          {
            foreignKeyName: "lotes_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lotes_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      obras: {
        Row: {
          administrativo_apdata_sync_em: string | null
          administrativo_email_apdata: string | null
          administrativo_nome_apdata: string | null
          ativo: boolean
          created_at: string
          folha_apdata: string | null
          id: string
          nome: string
          severidade: number | null
        }
        Insert: {
          administrativo_apdata_sync_em?: string | null
          administrativo_email_apdata?: string | null
          administrativo_nome_apdata?: string | null
          ativo?: boolean
          created_at?: string
          folha_apdata?: string | null
          id?: string
          nome: string
          severidade?: number | null
        }
        Update: {
          administrativo_apdata_sync_em?: string | null
          administrativo_email_apdata?: string | null
          administrativo_nome_apdata?: string | null
          ativo?: boolean
          created_at?: string
          folha_apdata?: string | null
          id?: string
          nome?: string
          severidade?: number | null
        }
        Relationships: []
      }
      preparacoes_offline: {
        Row: {
          client_operation_id: string | null
          consumido_em: string | null
          id: string
          obra_id: string
          preparado_em: string
          retirada_id: string
          snapshot: Json
          snapshot_hash: string
          status: string
          usuario_id: string
          valido_ate: string
        }
        Insert: {
          client_operation_id?: string | null
          consumido_em?: string | null
          id?: string
          obra_id: string
          preparado_em?: string
          retirada_id: string
          snapshot: Json
          snapshot_hash: string
          status?: string
          usuario_id: string
          valido_ate: string
        }
        Update: {
          client_operation_id?: string | null
          consumido_em?: string | null
          id?: string
          obra_id?: string
          preparado_em?: string
          retirada_id?: string
          snapshot?: Json
          snapshot_hash?: string
          status?: string
          usuario_id?: string
          valido_ate?: string
        }
        Relationships: [
          {
            foreignKeyName: "preparacoes_offline_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "preparacoes_offline_retirada_id_fkey"
            columns: ["retirada_id"]
            isOneToOne: false
            referencedRelation: "retiradas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "preparacoes_offline_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          apdata_sync_em: string | null
          ativo: boolean
          created_at: string
          id: string
          nome: string
          perfil: Database["public"]["Enums"]["perfil_tipo"]
          re_apdata: string | null
        }
        Insert: {
          apdata_sync_em?: string | null
          ativo?: boolean
          created_at?: string
          id: string
          nome?: string
          perfil?: Database["public"]["Enums"]["perfil_tipo"]
          re_apdata?: string | null
        }
        Update: {
          apdata_sync_em?: string | null
          ativo?: boolean
          created_at?: string
          id?: string
          nome?: string
          perfil?: Database["public"]["Enums"]["perfil_tipo"]
          re_apdata?: string | null
        }
        Relationships: []
      }
      retirada_item_controle: {
        Row: {
          calculado_em: string
          dias_antecipacao: number | null
          motivo: string | null
          periodicidade_dias: number | null
          retirada_anterior_em: string | null
          retirada_item_id: string
          retirada_permitida_em: string | null
          severidade_aplicada: number | null
          status: string
        }
        Insert: {
          calculado_em?: string
          dias_antecipacao?: number | null
          motivo?: string | null
          periodicidade_dias?: number | null
          retirada_anterior_em?: string | null
          retirada_item_id: string
          retirada_permitida_em?: string | null
          severidade_aplicada?: number | null
          status: string
        }
        Update: {
          calculado_em?: string
          dias_antecipacao?: number | null
          motivo?: string | null
          periodicidade_dias?: number | null
          retirada_anterior_em?: string | null
          retirada_item_id?: string
          retirada_permitida_em?: string | null
          severidade_aplicada?: number | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "retirada_item_controle_retirada_item_id_fkey"
            columns: ["retirada_item_id"]
            isOneToOne: true
            referencedRelation: "retirada_itens"
            referencedColumns: ["id"]
          },
        ]
      }
      retirada_item_custos: {
        Row: {
          atualizado_em: string
          fonte: string
          moeda: string
          referencia_sigob: string | null
          retirada_item_id: string
          valor_total: number
          valor_unitario: number
        }
        Insert: {
          atualizado_em?: string
          fonte?: string
          moeda?: string
          referencia_sigob?: string | null
          retirada_item_id: string
          valor_total: number
          valor_unitario: number
        }
        Update: {
          atualizado_em?: string
          fonte?: string
          moeda?: string
          referencia_sigob?: string | null
          retirada_item_id?: string
          valor_total?: number
          valor_unitario?: number
        }
        Relationships: [
          {
            foreignKeyName: "retirada_item_custos_retirada_item_id_fkey"
            columns: ["retirada_item_id"]
            isOneToOne: true
            referencedRelation: "retirada_itens"
            referencedColumns: ["id"]
          },
        ]
      }
      retirada_itens: {
        Row: {
          ca: string | null
          codigo_item: string | null
          created_at: string
          descricao_item: string
          id: string
          quantidade: number
          retirada_id: string
          unidade: string | null
        }
        Insert: {
          ca?: string | null
          codigo_item?: string | null
          created_at?: string
          descricao_item: string
          id?: string
          quantidade: number
          retirada_id: string
          unidade?: string | null
        }
        Update: {
          ca?: string | null
          codigo_item?: string | null
          created_at?: string
          descricao_item?: string
          id?: string
          quantidade?: number
          retirada_id?: string
          unidade?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "retirada_itens_retirada_id_fkey"
            columns: ["retirada_id"]
            isOneToOne: false
            referencedRelation: "retiradas"
            referencedColumns: ["id"]
          },
        ]
      }
      retiradas: {
        Row: {
          colaborador_id: string
          created_at: string
          criado_por: string | null
          data_retirada: string
          id: string
          obra_id: string
          origem: Database["public"]["Enums"]["retirada_origem"]
          sigob_id: string | null
          solicitacao_id: string | null
          status: Database["public"]["Enums"]["retirada_status"]
          substitui_aceite_id: string | null
          updated_at: string
        }
        Insert: {
          colaborador_id: string
          created_at?: string
          criado_por?: string | null
          data_retirada?: string
          id?: string
          obra_id: string
          origem?: Database["public"]["Enums"]["retirada_origem"]
          sigob_id?: string | null
          solicitacao_id?: string | null
          status?: Database["public"]["Enums"]["retirada_status"]
          substitui_aceite_id?: string | null
          updated_at?: string
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          criado_por?: string | null
          data_retirada?: string
          id?: string
          obra_id?: string
          origem?: Database["public"]["Enums"]["retirada_origem"]
          sigob_id?: string | null
          solicitacao_id?: string | null
          status?: Database["public"]["Enums"]["retirada_status"]
          substitui_aceite_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "retiradas_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "retiradas_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "retiradas_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "retiradas_solicitacao_id_fkey"
            columns: ["solicitacao_id"]
            isOneToOne: false
            referencedRelation: "solicitacoes_epi"
            referencedColumns: ["id"]
          },
        ]
      }
      solicitacao_epi_eventos: {
        Row: {
          criado_em: string
          dados: Json
          id: string
          solicitacao_id: string
          tipo_evento: string
          usuario_id: string | null
        }
        Insert: {
          criado_em?: string
          dados?: Json
          id?: string
          solicitacao_id: string
          tipo_evento: string
          usuario_id?: string | null
        }
        Update: {
          criado_em?: string
          dados?: Json
          id?: string
          solicitacao_id?: string
          tipo_evento?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "solicitacao_epi_eventos_solicitacao_id_fkey"
            columns: ["solicitacao_id"]
            isOneToOne: false
            referencedRelation: "solicitacoes_epi"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitacao_epi_eventos_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      solicitacao_epi_itens: {
        Row: {
          ca: string | null
          codigo_item: string
          criado_em: string
          descricao_item: string
          dias_antecipacao: number | null
          estoque_observacao: string | null
          id: string
          indisponivel_estoque: boolean
          motivo: string
          observacao: string | null
          periodicidade_dias: number | null
          prazo_status: string
          quantidade: number
          retirada_anterior_em: string | null
          retirada_permitida_em: string | null
          severidade_aplicada: number | null
          solicitacao_id: string
          unidade: string
        }
        Insert: {
          ca?: string | null
          codigo_item: string
          criado_em?: string
          descricao_item: string
          dias_antecipacao?: number | null
          estoque_observacao?: string | null
          id?: string
          indisponivel_estoque?: boolean
          motivo: string
          observacao?: string | null
          periodicidade_dias?: number | null
          prazo_status: string
          quantidade?: number
          retirada_anterior_em?: string | null
          retirada_permitida_em?: string | null
          severidade_aplicada?: number | null
          solicitacao_id: string
          unidade?: string
        }
        Update: {
          ca?: string | null
          codigo_item?: string
          criado_em?: string
          descricao_item?: string
          dias_antecipacao?: number | null
          estoque_observacao?: string | null
          id?: string
          indisponivel_estoque?: boolean
          motivo?: string
          observacao?: string | null
          periodicidade_dias?: number | null
          prazo_status?: string
          quantidade?: number
          retirada_anterior_em?: string | null
          retirada_permitida_em?: string | null
          severidade_aplicada?: number | null
          solicitacao_id?: string
          unidade?: string
        }
        Relationships: [
          {
            foreignKeyName: "solicitacao_epi_itens_solicitacao_id_fkey"
            columns: ["solicitacao_id"]
            isOneToOne: false
            referencedRelation: "solicitacoes_epi"
            referencedColumns: ["id"]
          },
        ]
      }
      solicitacoes_epi: {
        Row: {
          atendido_em: string | null
          atendido_por: string | null
          atualizado_em: string
          client_token: string | null
          colaborador_id: string
          criado_em: string
          criado_por: string | null
          data_contingencia: string | null
          devolucao_motivo: string | null
          devolucao_observacao: string | null
          devolvido_em: string | null
          devolvido_por: string | null
          estoque_atualizado_em: string | null
          estoque_atualizado_por: string | null
          estoque_observacao: string | null
          id: string
          numero: number
          obra_id: string
          observacao: string | null
          retirada_id: string | null
          status: string
          tipo: string
          voucher_manual: string | null
        }
        Insert: {
          atendido_em?: string | null
          atendido_por?: string | null
          atualizado_em?: string
          client_token?: string | null
          colaborador_id: string
          criado_em?: string
          criado_por?: string | null
          data_contingencia?: string | null
          devolucao_motivo?: string | null
          devolucao_observacao?: string | null
          devolvido_em?: string | null
          devolvido_por?: string | null
          estoque_atualizado_em?: string | null
          estoque_atualizado_por?: string | null
          estoque_observacao?: string | null
          id?: string
          numero?: number
          obra_id: string
          observacao?: string | null
          retirada_id?: string | null
          status?: string
          tipo?: string
          voucher_manual?: string | null
        }
        Update: {
          atendido_em?: string | null
          atendido_por?: string | null
          atualizado_em?: string
          client_token?: string | null
          colaborador_id?: string
          criado_em?: string
          criado_por?: string | null
          data_contingencia?: string | null
          devolucao_motivo?: string | null
          devolucao_observacao?: string | null
          devolvido_em?: string | null
          devolvido_por?: string | null
          estoque_atualizado_em?: string | null
          estoque_atualizado_por?: string | null
          estoque_observacao?: string | null
          id?: string
          numero?: number
          obra_id?: string
          observacao?: string | null
          retirada_id?: string | null
          status?: string
          tipo?: string
          voucher_manual?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "solicitacoes_epi_atendido_por_fkey"
            columns: ["atendido_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitacoes_epi_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitacoes_epi_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitacoes_epi_devolvido_por_fkey"
            columns: ["devolvido_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitacoes_epi_estoque_atualizado_por_fkey"
            columns: ["estoque_atualizado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitacoes_epi_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitacoes_epi_retirada_id_fkey"
            columns: ["retirada_id"]
            isOneToOne: true
            referencedRelation: "retiradas"
            referencedColumns: ["id"]
          },
        ]
      }
      usuarios_obras: {
        Row: {
          created_at: string
          id: string
          obra_id: string
          origem_acesso: string
          sincronizado_em: string | null
          usuario_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          obra_id: string
          origem_acesso?: string
          sincronizado_em?: string | null
          usuario_id: string
        }
        Update: {
          created_at?: string
          id?: string
          obra_id?: string
          origem_acesso?: string
          sincronizado_em?: string | null
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "usuarios_obras_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usuarios_obras_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vale_desconto_encaminhamentos: {
        Row: {
          assunto: string
          atualizado_em: string
          conteudo_snapshot: Json
          criado_em: string
          destinatario_email: string | null
          destinatario_nome: string | null
          enviado_em: string | null
          id: string
          obra_id: string
          origem_destinatario: string
          pdf_gerado_em: string | null
          pdf_sha256: string | null
          pdf_storage_path: string | null
          provider: string | null
          provider_message_id: string | null
          status: string
          tentativas: number
          ultimo_erro: string | null
          vale_id: string
        }
        Insert: {
          assunto: string
          atualizado_em?: string
          conteudo_snapshot?: Json
          criado_em?: string
          destinatario_email?: string | null
          destinatario_nome?: string | null
          enviado_em?: string | null
          id?: string
          obra_id: string
          origem_destinatario?: string
          pdf_gerado_em?: string | null
          pdf_sha256?: string | null
          pdf_storage_path?: string | null
          provider?: string | null
          provider_message_id?: string | null
          status: string
          tentativas?: number
          ultimo_erro?: string | null
          vale_id: string
        }
        Update: {
          assunto?: string
          atualizado_em?: string
          conteudo_snapshot?: Json
          criado_em?: string
          destinatario_email?: string | null
          destinatario_nome?: string | null
          enviado_em?: string | null
          id?: string
          obra_id?: string
          origem_destinatario?: string
          pdf_gerado_em?: string | null
          pdf_sha256?: string | null
          pdf_storage_path?: string | null
          provider?: string | null
          provider_message_id?: string | null
          status?: string
          tentativas?: number
          ultimo_erro?: string | null
          vale_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vale_desconto_encaminhamentos_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vale_desconto_encaminhamentos_vale_id_fkey"
            columns: ["vale_id"]
            isOneToOne: true
            referencedRelation: "vales_desconto"
            referencedColumns: ["id"]
          },
        ]
      }
      vale_desconto_eventos: {
        Row: {
          criado_em: string
          dados: Json
          id: string
          tipo_evento: string
          usuario_id: string | null
          vale_id: string
        }
        Insert: {
          criado_em?: string
          dados?: Json
          id?: string
          tipo_evento: string
          usuario_id?: string | null
          vale_id: string
        }
        Update: {
          criado_em?: string
          dados?: Json
          id?: string
          tipo_evento?: string
          usuario_id?: string | null
          vale_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vale_desconto_eventos_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vale_desconto_eventos_vale_id_fkey"
            columns: ["vale_id"]
            isOneToOne: false
            referencedRelation: "vales_desconto"
            referencedColumns: ["id"]
          },
        ]
      }
      vale_desconto_itens: {
        Row: {
          ca: string | null
          codigo_item: string
          criado_em: string
          descricao_item: string
          id: string
          moeda: string
          quantidade: number
          retirada_item_id: string | null
          solicitacao_item_id: string
          unidade: string
          vale_id: string
          valor_atualizado_em: string | null
          valor_fonte: string | null
          valor_total: number | null
          valor_unitario: number | null
        }
        Insert: {
          ca?: string | null
          codigo_item: string
          criado_em?: string
          descricao_item: string
          id?: string
          moeda?: string
          quantidade: number
          retirada_item_id?: string | null
          solicitacao_item_id: string
          unidade?: string
          vale_id: string
          valor_atualizado_em?: string | null
          valor_fonte?: string | null
          valor_total?: number | null
          valor_unitario?: number | null
        }
        Update: {
          ca?: string | null
          codigo_item?: string
          criado_em?: string
          descricao_item?: string
          id?: string
          moeda?: string
          quantidade?: number
          retirada_item_id?: string | null
          solicitacao_item_id?: string
          unidade?: string
          vale_id?: string
          valor_atualizado_em?: string | null
          valor_fonte?: string | null
          valor_total?: number | null
          valor_unitario?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vale_desconto_itens_retirada_item_id_fkey"
            columns: ["retirada_item_id"]
            isOneToOne: false
            referencedRelation: "retirada_itens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vale_desconto_itens_solicitacao_item_id_fkey"
            columns: ["solicitacao_item_id"]
            isOneToOne: false
            referencedRelation: "solicitacao_epi_itens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vale_desconto_itens_vale_id_fkey"
            columns: ["vale_id"]
            isOneToOne: false
            referencedRelation: "vales_desconto"
            referencedColumns: ["id"]
          },
        ]
      }
      vales_desconto: {
        Row: {
          aceite_epi_id: string | null
          almoxarife_id: string | null
          atualizado_em: string
          ciencia_colaborador_em: string | null
          ciencia_metodo: string | null
          ciencia_texto: string | null
          colaborador_funcao: string | null
          colaborador_id: string
          colaborador_nome: string
          colaborador_re: string
          criado_em: string
          criado_por: string | null
          decisao: string | null
          decisao_em: string | null
          decisao_observacao: string | null
          gestor_id: string | null
          id: string
          numero: number
          obra_id: string
          obra_nome: string
          origem: string
          retirada_id: string | null
          solicitacao_id: string
          status: string
        }
        Insert: {
          aceite_epi_id?: string | null
          almoxarife_id?: string | null
          atualizado_em?: string
          ciencia_colaborador_em?: string | null
          ciencia_metodo?: string | null
          ciencia_texto?: string | null
          colaborador_funcao?: string | null
          colaborador_id: string
          colaborador_nome: string
          colaborador_re: string
          criado_em?: string
          criado_por?: string | null
          decisao?: string | null
          decisao_em?: string | null
          decisao_observacao?: string | null
          gestor_id?: string | null
          id?: string
          numero?: number
          obra_id: string
          obra_nome: string
          origem?: string
          retirada_id?: string | null
          solicitacao_id: string
          status?: string
        }
        Update: {
          aceite_epi_id?: string | null
          almoxarife_id?: string | null
          atualizado_em?: string
          ciencia_colaborador_em?: string | null
          ciencia_metodo?: string | null
          ciencia_texto?: string | null
          colaborador_funcao?: string | null
          colaborador_id?: string
          colaborador_nome?: string
          colaborador_re?: string
          criado_em?: string
          criado_por?: string | null
          decisao?: string | null
          decisao_em?: string | null
          decisao_observacao?: string | null
          gestor_id?: string | null
          id?: string
          numero?: number
          obra_id?: string
          obra_nome?: string
          origem?: string
          retirada_id?: string | null
          solicitacao_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "vales_desconto_aceite_epi_id_fkey"
            columns: ["aceite_epi_id"]
            isOneToOne: false
            referencedRelation: "aceites_epi"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vales_desconto_almoxarife_id_fkey"
            columns: ["almoxarife_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vales_desconto_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vales_desconto_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vales_desconto_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vales_desconto_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vales_desconto_retirada_id_fkey"
            columns: ["retirada_id"]
            isOneToOne: true
            referencedRelation: "retiradas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vales_desconto_solicitacao_id_fkey"
            columns: ["solicitacao_id"]
            isOneToOne: true
            referencedRelation: "solicitacoes_epi"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      atualizar_solicitacao_epi: {
        Args: {
          _colaborador_id: string
          _itens: Json
          _observacao?: string
          _solicitacao_id: string
        }
        Returns: {
          numero: number
          solicitacao_id: string
          status: string
        }[]
      }
      cancelar_solicitacao_epi: {
        Args: { _solicitacao_id: string }
        Returns: undefined
      }
      configurar_biometria_local_piloto: {
        Args: { _validade_verificacao_segundos?: number }
        Returns: {
          exigir_para_aceite: boolean
          exigir_prova_vida: boolean
          id: number
          modo: string
          provedor: string
          updated_at: string
          updated_by: string | null
          validade_verificacao_segundos: number
        }
        SetofOptions: {
          from: "*"
          to: "biometria_config"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      configurar_biometria_piloto: {
        Args: {
          _exigir_para_aceite?: boolean
          _modo: string
          _provedor?: string
          _validade_verificacao_segundos?: number
        }
        Returns: {
          exigir_para_aceite: boolean
          exigir_prova_vida: boolean
          id: number
          modo: string
          provedor: string
          updated_at: string
          updated_by: string | null
          validade_verificacao_segundos: number
        }
        SetofOptions: {
          from: "*"
          to: "biometria_config"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      confirmar_entregas_almoxarife: {
        Args: { _documentos: string[]; _user_agent?: string }
        Returns: number
      }
      consultar_periodicidade_epi: {
        Args: {
          _codigo_item: string
          _colaborador_id: string
          _data_referencia?: string
        }
        Returns: {
          dias_antecipacao: number
          periodicidade_dias: number
          prazo_status: string
          retirada_anterior_em: string
          retirada_permitida_em: string
          severidade_aplicada: number
        }[]
      }
      criar_retirada_substituta: {
        Args: {
          _aceite_original_id: string
          _colaborador_id: string
          _data_retirada: string
          _itens: Json
          _obra_id: string
        }
        Returns: {
          retirada_id: string
        }[]
      }
      criar_solicitacao_epi: {
        Args: {
          _client_token?: string
          _colaborador_id: string
          _itens: Json
          _observacao?: string
        }
        Returns: {
          numero: number
          solicitacao_id: string
          status: string
        }[]
      }
      decidir_vale_desconto: {
        Args: { _decisao: string; _observacao?: string; _vale_id: string }
        Returns: {
          decisao_em: string
          status: string
          vale_id: string
        }[]
      }
      definir_participacao_biometria: {
        Args: { _ativo: boolean; _colaborador_id: string }
        Returns: {
          cadastro_id: string
          status: string
        }[]
      }
      devolver_solicitacao_tst: {
        Args: { _motivo: string; _observacao?: string; _solicitacao_id: string }
        Returns: undefined
      }
      emitir_documento_epi: {
        Args: {
          _aceite_ids: string[]
          _periodo_fim?: string
          _periodo_inicio?: string
          _tipo: string
        }
        Returns: {
          documento_id: string
          gerado_em: string
          hash_documento: string
          protocolo: string
        }[]
      }
      emitir_documento_epi_retiradas: {
        Args: {
          _periodo_fim?: string
          _periodo_inicio?: string
          _retirada_ids: string[]
          _tipo: string
        }
        Returns: {
          documento_id: string
          gerado_em: string
          hash_documento: string
          protocolo: string
        }[]
      }
      iniciar_entrega_solicitacao: {
        Args: { _solicitacao_id: string }
        Returns: string
      }
      invalidar_aceite_epi: {
        Args: {
          _aceite_id: string
          _motivo_codigo: string
          _observacao: string
        }
        Returns: {
          invalidacao_id: string
          invalidado_em: string
        }[]
      }
      is_gestor_obra: { Args: never; Returns: boolean }
      is_qsms_admin: { Args: never; Returns: boolean }
      is_tst: { Args: never; Returns: boolean }
      liberar_solicitacao_estoque: {
        Args: { _solicitacao_id: string }
        Returns: undefined
      }
      listar_catalogo_epi_sigob: {
        Args: never
        Returns: {
          ca: string
          codigo_item: string
          descricao_item: string
        }[]
      }
      listar_funcoes_dashboard_custos: {
        Args: { _obra_id: string }
        Returns: {
          funcao: string
        }[]
      }
      listar_obras_dashboard_custos: {
        Args: never
        Returns: {
          id: string
          nome: string
        }[]
      }
      listar_vales_desconto_dashboard: {
        Args: { _obra_id?: string }
        Returns: Json
      }
      marcar_encaminhamento_vale_enviado: {
        Args: {
          _encaminhamento_id: string
          _provider: string
          _provider_message_id?: string
        }
        Returns: undefined
      }
      marcar_encaminhamento_vale_erro: {
        Args: { _encaminhamento_id: string; _erro: string; _provider?: string }
        Returns: undefined
      }
      marcar_solicitacao_sem_estoque: {
        Args: {
          _codigos_item: string[]
          _observacao?: string
          _solicitacao_id: string
        }
        Returns: undefined
      }
      obter_dashboard_sms_colaborador: {
        Args: {
          _colaborador_id: string
          _fim: string
          _inicio: string
          _obra_id?: string
        }
        Returns: Json
      }
      obter_dashboard_sms_comparativo_funcao: {
        Args: {
          _fim: string
          _funcao: string
          _inicio: string
          _obra_id: string
        }
        Returns: Json
      }
      obter_dashboard_sms_custos: {
        Args: { _fim: string; _inicio: string; _obra_id?: string }
        Returns: Json
      }
      obter_estado_biometria_retirada: {
        Args: { _retirada_id: string }
        Returns: {
          cadastro_id: string
          cadastro_status: string
          exigir_para_aceite: boolean
          modo: string
          participante_piloto: boolean
          provedor: string
          ultima_capturado_em: string
          ultima_match: string
          ultima_prova_vida: string
          ultima_resultado: string
          ultima_valido_ate: string
          ultima_verificacao_id: string
        }[]
      }
      obter_status_vale_desconto_solicitacao: {
        Args: { _solicitacao_id: string }
        Returns: {
          ciencia_colaborador_em: string
          decisao: string
          decisao_em: string
          numero: number
          requer_ciencia: boolean
          status: string
          vale_id: string
        }[]
      }
      pode_acessar_lote: { Args: { _lote_id: string }; Returns: boolean }
      pode_consultar_custos: { Args: { _obra_id?: string }; Returns: boolean }
      pode_registrar_contingencia: {
        Args: { _obra_id: string }
        Returns: boolean
      }
      pode_solicitar_epi: { Args: { _obra_id: string }; Returns: boolean }
      preparar_encaminhamento_vale_backend: {
        Args: { _vale_id: string }
        Returns: string
      }
      preparar_retirada_offline: {
        Args: { _retirada_id: string }
        Returns: {
          preparacao_id: string
          preparado_em: string
          retirada_id: string
          snapshot: Json
          snapshot_hash: string
          substitui_aceite_id: string
          valido_ate: string
        }[]
      }
      registrar_aceite_epi: {
        Args: {
          _assinado_em_dispositivo?: string
          _assinatura_arquivo: string
          _assinatura_hash: string
          _metadados?: Json
          _retirada_id: string
          _user_agent?: string
        }
        Returns: {
          aceite_id: string
          protocolo: string
        }[]
      }
      registrar_aceite_epi_offline: {
        Args: {
          _assinado_em_dispositivo: string
          _assinatura_arquivo: string
          _assinatura_hash: string
          _client_operation_id: string
          _metadados?: Json
          _preparacao_id: string
          _user_agent?: string
        }
        Returns: {
          aceite_id: string
          mensagem: string
          protocolo: string
          sincronizacao_status: string
        }[]
      }
      registrar_contingencia_epi: {
        Args: {
          _arquivo_mime: string
          _arquivo_nome: string
          _arquivo_path: string
          _arquivo_sha256: string
          _arquivo_tamanho: number
          _client_token?: string
          _colaborador_id: string
          _data_retirada: string
          _itens: Json
          _observacao?: string
        }
        Returns: {
          codigo_contingencia: string
          numero: number
          retirada_id: string
          solicitacao_id: string
        }[]
      }
      registrar_inicio_coleta: {
        Args: { _retirada_id: string }
        Returns: boolean
      }
      registrar_recebimento_epi_biometrico: {
        Args: {
          _confirmado_em_dispositivo?: string
          _metadados?: Json
          _retirada_id: string
          _user_agent?: string
        }
        Returns: {
          aceite_id: string
          protocolo: string
        }[]
      }
      registrar_verificacao_biometrica_demo: {
        Args: { _capturado_em: string; _metadados?: Json; _retirada_id: string }
        Returns: {
          resultado: string
          valido_ate: string
          verificacao_id: string
        }[]
      }
      sincronizar_acessos_apdata: {
        Args: { _folhas_apdata: string[]; _re_apdata: string }
        Returns: Json
      }
      sincronizar_administrativo_apdata: {
        Args: { _email: string; _folha_apdata: string; _nome: string }
        Returns: Json
      }
      tem_acesso_dashboard_obra: {
        Args: { _obra_id: string }
        Returns: boolean
      }
      tem_acesso_obra: { Args: { _obra_id: string }; Returns: boolean }
      verificar_documento_epi_publico: {
        Args: { _protocolo: string }
        Returns: {
          aceites_invalidos: number
          encontrado: boolean
          gerado_em: string
          hash_documento: string
          integro: boolean
          protocolo: string
          status: string
          tipo: string
        }[]
      }
      verificar_integridade_aceite: {
        Args: { _aceite_id: string }
        Returns: {
          aceite_id: string
          detalhes: Json
          hmac_valido: boolean
          integro: boolean
          protocolo: string
          snapshot_hash_valido: boolean
          status: string
          verificado_em: string
        }[]
      }
      verificar_integridade_biometria_aceite: {
        Args: { _aceite_id: string }
        Returns: {
          encontrado: boolean
          integro: boolean
          modo: string
          verificacao_id: string
          verificacao_integra: boolean
          verificado_em: string
          vinculo_integro: boolean
        }[]
      }
    }
    Enums: {
      documento_status:
        | "RASCUNHO"
        | "AGUARDANDO_ALMOXARIFE"
        | "AGUARDANDO_COLABORADOR"
        | "DIVERGENCIA"
        | "CONCLUIDO"
        | "EXPIRADO"
        | "CANCELADO"
      lote_status: "RASCUNHO" | "ATIVO" | "CONCLUIDO" | "CANCELADO"
      perfil_tipo: "QSMS_ADMIN" | "ALMOXARIFE" | "TST" | "GESTOR_OBRA"
      retirada_origem: "SIMULADO" | "SIGOB" | "SOLICITACAO" | "CONTINGENCIA"
      retirada_status: "AGUARDANDO_ACEITE" | "CONCLUIDA" | "CANCELADA"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      documento_status: [
        "RASCUNHO",
        "AGUARDANDO_ALMOXARIFE",
        "AGUARDANDO_COLABORADOR",
        "DIVERGENCIA",
        "CONCLUIDO",
        "EXPIRADO",
        "CANCELADO",
      ],
      lote_status: ["RASCUNHO", "ATIVO", "CONCLUIDO", "CANCELADO"],
      perfil_tipo: ["QSMS_ADMIN", "ALMOXARIFE", "TST", "GESTOR_OBRA"],
      retirada_origem: ["SIMULADO", "SIGOB", "SOLICITACAO", "CONTINGENCIA"],
      retirada_status: ["AGUARDANDO_ACEITE", "CONCLUIDA", "CANCELADA"],
    },
  },
} as const
