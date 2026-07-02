CREATE TABLE "categorias" (
	"id_categoria" serial PRIMARY KEY NOT NULL,
	"nombre" varchar(100) NOT NULL,
	"descripcion" varchar(255),
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL,
	CONSTRAINT "categorias_nombre_unique" UNIQUE("nombre")
);
--> statement-breakpoint
CREATE TABLE "clientes" (
	"id_cliente" serial PRIMARY KEY NOT NULL,
	"nombre" varchar(100) NOT NULL,
	"apellido_paterno" varchar(100) NOT NULL,
	"apellido_materno" varchar(100),
	"telefono" varchar(20) NOT NULL,
	"correo" varchar(255) NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"esta_activo" boolean DEFAULT true NOT NULL,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL,
	CONSTRAINT "clientes_correo_unique" UNIQUE("correo")
);
--> statement-breakpoint
CREATE TABLE "direcciones_clientes" (
	"id_direccion" serial PRIMARY KEY NOT NULL,
	"id_cliente" integer NOT NULL,
	"alias_direccion" varchar(50),
	"calle" varchar(150) NOT NULL,
	"numero_exterior" varchar(20) NOT NULL,
	"numero_interior" varchar(20),
	"colonia" varchar(100) NOT NULL,
	"codigo_postal" varchar(10) NOT NULL,
	"referencias" text,
	"url_maps" text,
	"es_principal" boolean DEFAULT false NOT NULL,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
CREATE TABLE "empresas" (
	"id_empresa" serial PRIMARY KEY NOT NULL,
	"nombre_comercial" varchar(150) NOT NULL,
	"razon_social" varchar(150),
	"rfc" varchar(13),
	"whatsapp" varchar(20) NOT NULL,
	"domicilio_fiscal" text,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
CREATE TABLE "productos" (
	"id_producto" serial PRIMARY KEY NOT NULL,
	"id_categoria" integer NOT NULL,
	"nombre" varchar(100) NOT NULL,
	"descripcion" text,
	"gramaje" varchar(50),
	"precio" numeric(10, 2) NOT NULL,
	"vigencia_hasta" date,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sucursal" (
	"id_sucursal" serial PRIMARY KEY NOT NULL,
	"id_empresa" integer NOT NULL,
	"nombre" varchar(100) NOT NULL,
	"whatsapp" varchar(15) NOT NULL,
	"calle" varchar(150) NOT NULL,
	"colonia" varchar(100) NOT NULL,
	"codigo_postal" varchar(10) NOT NULL,
	"url_maps" text,
	"esta_activa" boolean DEFAULT true NOT NULL,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" integer NOT NULL,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer NOT NULL,
	"row_id" bigserial NOT NULL
);
--> statement-breakpoint
CREATE TABLE "usuarios" (
	"id_usuario" bigserial PRIMARY KEY NOT NULL,
	"nombre" varchar(100) NOT NULL,
	"corrreo" varchar(255) NOT NULL,
	"passwordHash" varchar(255) NOT NULL,
	"rol" varchar(30) NOT NULL,
	"esta_activo" boolean DEFAULT true,
	"create_date" timestamp DEFAULT now() NOT NULL,
	"create_user_id" bigint,
	"update_date" timestamp DEFAULT now() NOT NULL,
	"update_user_id" integer,
	"row_id" bigserial NOT NULL,
	CONSTRAINT "usuarios_corrreo_unique" UNIQUE("corrreo")
);
--> statement-breakpoint
ALTER TABLE "categorias" ADD CONSTRAINT "categorias_create_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "categorias" ADD CONSTRAINT "categorias_update_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clientes" ADD CONSTRAINT "clientes_create_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clientes" ADD CONSTRAINT "clientes_update_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "direcciones_clientes" ADD CONSTRAINT "direcciones_clientes_id_cliente_clientes_id_cliente_fk" FOREIGN KEY ("id_cliente") REFERENCES "public"."clientes"("id_cliente") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "direcciones_clientes" ADD CONSTRAINT "direcciones_clientes_create_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "direcciones_clientes" ADD CONSTRAINT "direcciones_clientes_update_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "empresas" ADD CONSTRAINT "empresas_create_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "empresas" ADD CONSTRAINT "empresas_update_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "productos" ADD CONSTRAINT "productos_id_categoria_categorias_id_categoria_fk" FOREIGN KEY ("id_categoria") REFERENCES "public"."categorias"("id_categoria") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "productos" ADD CONSTRAINT "productos_create_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "productos" ADD CONSTRAINT "productos_update_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sucursal" ADD CONSTRAINT "sucursal_id_empresa_empresas_id_empresa_fk" FOREIGN KEY ("id_empresa") REFERENCES "public"."empresas"("id_empresa") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sucursal" ADD CONSTRAINT "sucursal_create_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sucursal" ADD CONSTRAINT "sucursal_update_user_id_usuarios_id_usuario_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_create_user_id_fk" FOREIGN KEY ("create_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usuarios" ADD CONSTRAINT "update_user_id_fk" FOREIGN KEY ("update_user_id") REFERENCES "public"."usuarios"("id_usuario") ON DELETE no action ON UPDATE no action;