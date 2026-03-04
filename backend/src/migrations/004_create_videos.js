exports.up = async function(knex) {
  await knex.schema.createTable('videos', (table) => {
    table.increments('id').primary();
    table.integer('section_id').unsigned().notNullable();
    table.string('title', 255).notNullable();
    table.text('description');
    table.string('youtube_url', 255).notNullable();
    table.string('youtube_video_id', 50).notNullable();
    table.integer('order_index').notNullable();
    table.integer('duration_seconds').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    
    table.foreign('section_id').references('id').inTable('sections').onDelete('CASCADE');
    table.index(['section_id', 'order_index']);
    table.unique(['section_id', 'order_index']);
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('videos');
};
