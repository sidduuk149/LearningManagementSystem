exports.up = async function(knex) {
  await knex.schema.createTable('sections', (table) => {
    table.increments('id').primary();
    table.integer('subject_id').unsigned().notNullable();
    table.string('title', 255).notNullable();
    table.integer('order_index').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    
    table.foreign('subject_id').references('id').inTable('subjects').onDelete('CASCADE');
    table.index(['subject_id', 'order_index']);
    table.unique(['subject_id', 'order_index']);
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('sections');
};
